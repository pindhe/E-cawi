import random
import string
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .auth_views import LoginRateThrottle
from .models import OTPVerification, NewsletterSubscription
from .serializers import (
    ChangePasswordSerializer,
    GoogleAuthSerializer,
    OTPVerifySerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {'refresh': str(refresh), 'access': str(refresh.access_token)}


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        code = ''.join(random.choices(string.digits, k=6))
        OTPVerification.objects.create(
            user=user, code=code, purpose='email_verify',
            expires_at=timezone.now() + timedelta(minutes=15)
        )
        tokens = get_tokens_for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': tokens,
            'message': 'Registration successful. Please verify your email.',
        }, status=status.HTTP_201_CREATED)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(serializer.validated_data['old_password']):
            return Response({'detail': 'Incorrect current password.'}, status=status.HTTP_400_BAD_REQUEST)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'message': 'Password changed successfully.'})


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = User.objects.get(email=serializer.validated_data['email'])
            code = ''.join(random.choices(string.digits, k=6))
            OTPVerification.objects.create(
                user=user, code=code, purpose='password_reset',
                expires_at=timezone.now() + timedelta(minutes=15)
            )
        except User.DoesNotExist:
            pass
        return Response({'message': 'If the email exists, a reset code has been sent.'})


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = User.objects.get(email=serializer.validated_data['email'])
            otp = OTPVerification.objects.filter(
                user=user, code=serializer.validated_data['code'],
                purpose='password_reset', is_used=False,
                expires_at__gt=timezone.now()
            ).latest('created_at')
            otp.is_used = True
            otp.save()
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({'message': 'Password reset successful.'})
        except (User.DoesNotExist, OTPVerification.DoesNotExist):
            return Response({'detail': 'Invalid or expired code.'}, status=status.HTTP_400_BAD_REQUEST)


class VerifyEmailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            otp = OTPVerification.objects.filter(
                user=request.user, code=serializer.validated_data['code'],
                purpose='email_verify', is_used=False,
                expires_at__gt=timezone.now()
            ).latest('created_at')
            otp.is_used = True
            otp.save()
            request.user.email_verified = True
            request.user.save()
            return Response({'message': 'Email verified successfully.'})
        except OTPVerification.DoesNotExist:
            return Response({'detail': 'Invalid or expired code.'}, status=status.HTTP_400_BAD_REQUEST)


class GoogleAuthView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [] if settings.DEBUG else [LoginRateThrottle]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        google_id = data['google_id']
        email = data['email'].strip().lower()

        user = User.objects.filter(google_id=google_id).first()
        created = False

        if user is None:
            user = User.objects.filter(email__iexact=email).first()
            if user is not None:
                if user.google_id and user.google_id != google_id:
                    return Response(
                        {'detail': 'This email is already linked to a different Google account.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                user.google_id = google_id
                user.email_verified = True
                if data.get('first_name') and not user.first_name:
                    user.first_name = data['first_name']
                if data.get('last_name') and not user.last_name:
                    user.last_name = data['last_name']
                user.save(update_fields=['google_id', 'email_verified', 'first_name', 'last_name'])
            else:
                base_username = email.split('@')[0]
                username = base_username
                suffix = 1
                while User.objects.filter(username=username).exists():
                    username = f'{base_username}{suffix}'
                    suffix += 1
                user = User.objects.create(
                    google_id=google_id,
                    email=email,
                    username=username,
                    first_name=data.get('first_name', ''),
                    last_name=data.get('last_name', ''),
                    email_verified=True,
                )
                created = True

        if user.status == User.Status.BANNED:
            return Response({'detail': 'Account banned.'}, status=status.HTTP_403_FORBIDDEN)
        tokens = get_tokens_for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': tokens,
            'is_new': created,
        })


class ResendOTPView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        code = ''.join(random.choices(string.digits, k=6))
        OTPVerification.objects.create(
            user=request.user, code=code, purpose='email_verify',
            expires_at=timezone.now() + timedelta(minutes=15)
        )
        return Response({'message': 'Verification code sent.'})


class NewsletterSubscribeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'detail': 'Email required.'}, status=status.HTTP_400_BAD_REQUEST)
        NewsletterSubscription.objects.get_or_create(email=email)
        return Response({'message': 'Subscribed successfully.'})
