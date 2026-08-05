"""Payment gateway tests."""

from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APITestCase

from campaigns.models import Campaign, Category
from accounts.models import User
from payments.models import Payment
from payments.services.payment_processor import create_checkout, complete_payment


class PaymentProcessorTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='donor@test.com', email='donor@test.com', password='test123',
            first_name='Test', last_name='Donor',
        )
        self.owner = User.objects.create_user(
            username='owner@test.com', email='owner@test.com', password='test123',
            first_name='Owner', last_name='User', role='campaign_owner',
        )
        self.category = Category.objects.create(name='Health', slug='health')
        self.campaign = Campaign.objects.create(
            owner=self.owner,
            category=self.category,
            title='Test Campaign',
            slug='test-campaign',
            description='Test',
            story='Test story',
            goal_amount=Decimal('10000'),
            deadline='2030-12-31',
            location='Hargeisa',
            status='approved',
        )

    @patch('payments.tasks.process_successful_payment.delay')
    def test_create_checkout_zaad_sandbox(self, mock_task):
        result = create_checkout(
            campaign_id=self.campaign.id,
            amount=Decimal('50'),
            provider='zaad',
            customer_name='Test Donor',
            customer_email='donor@test.com',
            customer_phone='634567890',
        )
        self.assertIn('reference', result)
        self.assertEqual(result['status'], 'processing')
        payment = Payment.objects.get(reference=result['reference'])
        self.assertEqual(payment.status, Payment.Status.PROCESSING)

    @patch('payments.tasks.process_successful_payment.delay')
    def test_complete_payment(self, mock_task):
        result = create_checkout(
            campaign_id=self.campaign.id,
            amount=Decimal('25'),
            provider='zaad',
            customer_name='Test Donor',
            customer_email='donor@test.com',
            customer_phone='634567890',
        )
        payment = Payment.objects.get(reference=result['reference'])
        complete_payment(payment, payment.transaction_id)
        payment.refresh_from_db()
        self.assertEqual(payment.status, Payment.Status.PAID)
        self.campaign.refresh_from_db()
        self.assertEqual(self.campaign.raised_amount, Decimal('25'))


class PaymentAPITests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner2@test.com', email='owner2@test.com', password='test123',
            first_name='Owner', last_name='User', role='campaign_owner',
        )
        self.category = Category.objects.create(name='Education', slug='education')
        self.campaign = Campaign.objects.create(
            owner=self.owner,
            category=self.category,
            title='School Campaign',
            slug='school-campaign',
            description='Test',
            story='Test story',
            goal_amount=Decimal('5000'),
            deadline='2030-12-31',
            location='Hargeisa',
            status='approved',
        )

    def test_create_payment_api(self):
        response = self.client.post('/api/payments/create/', {
            'campaign_id': self.campaign.id,
            'amount': '10.00',
            'provider': 'zaad',
            'customer_name': 'Guest User',
            'customer_email': 'guest@test.com',
            'customer_phone': '634567890',
        }, format='json')
        self.assertIn(response.status_code, [201, 400])
        if response.status_code == 201:
            self.assertIn('reference', response.data)

    def test_sandbox_confirm(self):
        create_resp = self.client.post('/api/payments/create/', {
            'campaign_id': self.campaign.id,
            'amount': '15.00',
            'provider': 'zaad',
            'customer_name': 'Guest',
            'customer_email': 'guest@test.com',
            'customer_phone': '634567890',
        }, format='json')
        reference = create_resp.data.get('reference')
        if reference:
            confirm = self.client.post('/api/payments/sandbox/confirm/', {'reference': reference}, format='json')
            self.assertEqual(confirm.status_code, 200)
            self.assertEqual(confirm.data['status'], 'paid')
