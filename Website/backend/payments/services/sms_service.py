"""SMS notification service."""

import logging

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


def send_sms(phone: str, message: str) -> bool:
    phone = phone.replace(' ', '')
    if not phone:
        return False

    if settings.SMS_BACKEND == 'console':
        logger.info('[SMS] To: %s | Message: %s', phone, message)
        print(f'[SMS] To: {phone} | Message: {message}')
        return True

    if not settings.SMS_API_URL or not settings.SMS_API_KEY:
        logger.warning('SMS not configured, skipping')
        return False

    try:
        response = requests.post(
            settings.SMS_API_URL,
            json={'to': phone, 'message': message},
            headers={'Authorization': f'Bearer {settings.SMS_API_KEY}'},
            timeout=15,
        )
        return response.ok
    except Exception:
        logger.exception('SMS send failed')
        return False
