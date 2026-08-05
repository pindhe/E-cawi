import os

from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'caawi.settings')

app = Celery('caawi')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()
