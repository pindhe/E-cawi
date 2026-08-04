from rest_framework_simplejwt.views import TokenObtainPairView

from .tokens import EmailTokenObtainPairSerializer


class EmailTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer
