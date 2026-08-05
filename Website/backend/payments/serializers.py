from rest_framework import serializers

from payments.models import Payment, PaymentAttempt, Refund, Transaction, WebhookLog


class PaymentSerializer(serializers.ModelSerializer):
    provider_display = serializers.CharField(source='get_provider_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'reference', 'provider', 'provider_display', 'transaction_id',
            'amount', 'currency', 'status', 'status_display', 'phone_number',
            'email', 'metadata', 'created_at', 'updated_at', 'paid_at',
        ]
        read_only_fields = fields


class PaymentCreateSerializer(serializers.Serializer):
    campaign_id = serializers.IntegerField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0.01)
    provider = serializers.ChoiceField(choices=Payment.Provider.choices)
    customer_name = serializers.CharField(max_length=255)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    is_anonymous = serializers.BooleanField(default=False)
    message = serializers.CharField(required=False, allow_blank=True)
    transfer_reference = serializers.CharField(required=False, allow_blank=True)
    success_url = serializers.URLField(required=False, allow_blank=True)
    cancel_url = serializers.URLField(required=False, allow_blank=True)

    def validate_provider(self, value):
        if value in ('premier',):
            raise serializers.ValidationError('Premier Wallet checkout is coming soon.')
        return value

    def validate(self, attrs):
        provider = attrs['provider']
        phone = attrs.get('customer_phone', '')
        if provider in ('zaad', 'edahab') and not phone.strip():
            raise serializers.ValidationError({'customer_phone': 'Phone number is required.'})
        return attrs


class PaymentVerifySerializer(serializers.Serializer):
    payment_id = serializers.UUIDField(required=False)
    reference = serializers.CharField(required=False)

    def validate(self, attrs):
        if not attrs.get('payment_id') and not attrs.get('reference'):
            raise serializers.ValidationError('Provide payment_id or reference.')
        return attrs


class RefundSerializer(serializers.ModelSerializer):
    class Meta:
        model = Refund
        fields = ['id', 'payment', 'amount', 'reason', 'status', 'provider_refund_id', 'created_at', 'completed_at']
        read_only_fields = fields


class RefundCreateSerializer(serializers.Serializer):
    payment_id = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    reason = serializers.CharField(required=False, allow_blank=True)


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['id', 'provider', 'transaction_id', 'amount', 'currency', 'status', 'created_at']
        read_only_fields = fields
