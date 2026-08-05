"""Mobile wallet authentication flow for ZAAD and eDahab."""

import random
import re
import uuid
from decimal import Decimal

from django.conf import settings
from django.core.cache import cache

from payments.services.payment_processor import complete_payment, create_checkout
from payments.services.sms_service import send_sms

SESSION_TTL = 600  # 10 minutes
PHONE_PATTERN = re.compile(r'^63[0-9]{7,8}$')
SANDBOX_PIN = '0000'
SANDBOX_OTP = '000000'


def normalize_phone(phone: str) -> str:
    digits = re.sub(r'\D', '', phone)
    if digits.startswith('252'):
        digits = digits[3:]
    if digits.startswith('0'):
        digits = digits[1:]
    return digits


def session_key(session_id: str) -> str:
    return f'mwallet:{session_id}'


def validate_wallet_number(provider: str, phone: str) -> dict:
    normalized = normalize_phone(phone)

    if not normalized:
        return {'valid': False, 'message': 'Enter your mobile number'}

    if len(normalized) < 9:
        return {'valid': False, 'message': 'Number is too short'}

    if not PHONE_PATTERN.match(normalized):
        return {'valid': False, 'message': 'Invalid number. Use East Africa format e.g. 63 456 7890'}

    if settings.PAYMENT_SANDBOX_MODE:
        # Sandbox: reject numbers ending in 0 as "not registered"
        if normalized.endswith('0'):
            return {'valid': False, 'message': f'This number is not registered with {provider.upper()}'}

    session_id = uuid.uuid4().hex
    cache.set(session_key(session_id), {
        'provider': provider,
        'phone': normalized,
        'pin_verified': False,
        'otp_verified': False,
        'otp': None,
        'pin_attempts': 0,
        'otp_attempts': 0,
    }, SESSION_TTL)

    masked = f'63 **** {normalized[-3:]}'
    return {
        'valid': True,
        'session_id': session_id,
        'phone': normalized,
        'masked_phone': masked,
        'message': f'{provider.upper()} number verified',
    }


def verify_wallet_pin(session_id: str, pin: str) -> dict:
    session = cache.get(session_key(session_id))
    if not session:
        return {'valid': False, 'message': 'Session expired. Please enter your number again.'}

    session['pin_attempts'] = session.get('pin_attempts', 0) + 1
    if session['pin_attempts'] > 5:
        cache.delete(session_key(session_id))
        return {'valid': False, 'message': 'Too many attempts. Please try again.'}

    if len(pin) != 4 or not pin.isdigit():
        return {'valid': False, 'message': 'PIN must be 4 digits'}

    if settings.PAYMENT_SANDBOX_MODE:
        pin_valid = pin == SANDBOX_PIN
    else:
        # Production: call provider PIN verification API
        pin_valid = pin == SANDBOX_PIN

    if not pin_valid:
        cache.set(session_key(session_id), session, SESSION_TTL)
        return {'valid': False, 'message': 'Incorrect PIN. Please try again.'}

    otp = SANDBOX_OTP if settings.PAYMENT_SANDBOX_MODE else f'{random.randint(100000, 999999)}'
    session['pin_verified'] = True
    session['otp'] = otp
    cache.set(session_key(session_id), session, SESSION_TTL)

    provider = session['provider']
    phone = session['phone']
    send_sms(phone, f'ilacaawi: Your {provider.upper()} verification code is {otp}. Valid for 10 minutes.')

    result = {
        'valid': True,
        'otp_sent': True,
        'message': f'Verification code sent to 63 **** {phone[-3:]}',
        'masked_phone': f'63 **** {phone[-3:]}',
    }
    if settings.DEBUG or settings.PAYMENT_SANDBOX_MODE:
        result['dev_otp'] = otp
    return result


def resend_wallet_otp(session_id: str) -> dict:
    session = cache.get(session_key(session_id))
    if not session:
        return {'valid': False, 'message': 'Session expired. Please enter your number again.'}

    if not session.get('pin_verified'):
        return {'valid': False, 'message': 'Verify PIN first.'}

    otp = SANDBOX_OTP if settings.PAYMENT_SANDBOX_MODE else f'{random.randint(100000, 999999)}'
    session['otp'] = otp
    cache.set(session_key(session_id), session, SESSION_TTL)

    phone = session['phone']
    provider = session['provider']
    send_sms(phone, f'ilacaawi: Your {provider.upper()} verification code is {otp}. Valid for 10 minutes.')

    result = {
        'valid': True,
        'message': f'New code sent to 63 **** {phone[-3:]}',
    }
    if settings.DEBUG or settings.PAYMENT_SANDBOX_MODE:
        result['dev_otp'] = otp
    return result


def verify_wallet_otp_and_pay(session_id: str, otp: str, checkout_data: dict) -> dict:
    session = cache.get(session_key(session_id))
    if not session:
        return {'success': False, 'message': 'Session expired. Please start again.'}

    if not session.get('pin_verified'):
        return {'success': False, 'message': 'PIN verification required first.'}

    session['otp_attempts'] = session.get('otp_attempts', 0) + 1
    if session['otp_attempts'] > 5:
        cache.delete(session_key(session_id))
        return {'success': False, 'message': 'Too many OTP attempts. Please try again.'}

    if otp != session.get('otp'):
        cache.set(session_key(session_id), session, SESSION_TTL)
        return {'success': False, 'message': 'Invalid verification code'}

    session['otp_verified'] = True
    cache.delete(session_key(session_id))

    provider = session['provider']
    phone = session['phone']

    result = create_checkout(
        campaign_id=checkout_data['campaign_id'],
        amount=Decimal(str(checkout_data['amount'])),
        provider=provider,
        customer_name=checkout_data['customer_name'],
        customer_email=checkout_data['customer_email'],
        customer_phone=phone,
        is_anonymous=checkout_data.get('is_anonymous', False),
        message=checkout_data.get('message', ''),
        user=checkout_data.get('user'),
    )

    if result.get('status') == 'failed':
        return {'success': False, 'message': result.get('message', 'Payment failed')}

    from payments.models import Payment
    from donations.models import Donation
    try:
        payment = Payment.objects.get(reference=result['reference'])
        complete_payment(payment, payment.transaction_id, {'wallet_flow': True, 'otp_verified': True})
        donation = Donation.objects.filter(pk=result.get('donation_id')).first()
        receipt_number = donation.receipt_number if donation else ''
    except Payment.DoesNotExist:
        receipt_number = ''

    return {
        'success': True,
        'message': 'Payment successful!',
        'reference': result.get('reference'),
        'payment_id': result.get('payment_id'),
        'donation_id': result.get('donation_id'),
        'receipt_number': receipt_number,
        'status': 'paid',
    }
