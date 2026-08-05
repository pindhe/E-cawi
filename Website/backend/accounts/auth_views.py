from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from django.contrib.auth import get_user_model

from .serializers import UserSerializer
from .tokens import EmailTokenObtainPairSerializer

User = get_user_model()


class LoginRateThrottle(AnonRateThrottle):
    rate = '30/minute'


class EmailTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer
    throttle_classes = [LoginRateThrottle]

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code != 200:
            return response

        email = request.data.get('email', '').strip().lower()
        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            return response

        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': response.data['access'],
                'refresh': response.data['refresh'],
            },
        })
