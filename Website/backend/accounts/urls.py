from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .auth_views import EmailTokenObtainPairView

from .views import (
    ChangePasswordView,
    GoogleAuthView,
    NewsletterSubscribeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    ProfileView,
    RegisterView,
    ResendOTPView,
    VerifyEmailView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', EmailTokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh_alias'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('me/', ProfileView.as_view(), name='me'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password_reset'),
    path('forgot-password/', PasswordResetRequestView.as_view(), name='forgot_password'),
    path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('reset-password/', PasswordResetConfirmView.as_view(), name='reset_password'),
    path('verify-email/', VerifyEmailView.as_view(), name='verify_email'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend_otp'),
    path('google/', GoogleAuthView.as_view(), name='google_auth'),
    path('newsletter/', NewsletterSubscribeView.as_view(), name='newsletter'),
]
