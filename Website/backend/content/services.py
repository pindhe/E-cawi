"""Contact form email notifications."""

import logging

from django.conf import settings
from django.core.mail import EmailMessage, send_mail

logger = logging.getLogger(__name__)


def get_contact_notify_email() -> str:
    return getattr(settings, 'CONTACT_NOTIFY_EMAIL', 'kharash420@gmail.com')


def send_contact_admin_notification(submission) -> bool:
    """Notify site owner when someone submits the contact form."""
    notify_to = get_contact_notify_email()
    if not notify_to:
        return False

    subject = f'[ilacaawi Contact] {submission.subject}'
    body = (
        f'New message from the ilacaawi contact form\n\n'
        f'Name: {submission.name}\n'
        f'Email: {submission.email}\n'
        f'Subject: {submission.subject}\n'
        f'Submitted: {submission.created_at:%Y-%m-%d %H:%M}\n\n'
        f'Message:\n'
        f'{"—" * 40}\n'
        f'{submission.message}\n'
        f'{"—" * 40}\n\n'
        f'Reply to this email to respond directly to {submission.name}.'
    )

    try:
        email = EmailMessage(
            subject=subject,
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[notify_to],
            reply_to=[submission.email],
        )
        email.send(fail_silently=False)
        return True
    except Exception:
        logger.exception('Failed to send contact admin notification to %s', notify_to)
        return False


def send_contact_auto_reply(submission) -> bool:
    """Send confirmation to the person who submitted the contact form."""
    subject = 'We received your message — ilacaawi'
    body = (
        f'Hi {submission.name},\n\n'
        f'Thank you for contacting ilacaawi. We have received your message about '
        f'"{submission.subject}" and will respond within 24 hours on business days.\n\n'
        f'Your message:\n'
        f'{"—" * 40}\n'
        f'{submission.message}\n'
        f'{"—" * 40}\n\n'
        f'If you need urgent help, reply to this email or call our support line.\n\n'
        f'— The ilacaawi Team\n'
        f"East Africa's trusted crowdfunding platform"
    )

    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[submission.email],
            fail_silently=False,
        )
        return True
    except Exception:
        logger.exception('Failed to send contact auto-reply to %s', submission.email)
        return False


def handle_contact_submission(submission) -> None:
    send_contact_admin_notification(submission)
    send_contact_auto_reply(submission)
