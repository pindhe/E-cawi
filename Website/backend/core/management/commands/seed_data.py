from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed ilacaawi database with sample data'

    def handle(self, *args, **options):
        from campaigns.models import Category, Campaign
        from donations.models import Donation

        self.stdout.write('Seeding data...')

        admin, created = User.objects.get_or_create(
            email='admin@caawi.so',
            defaults={
                'username': 'admin',
                'first_name': 'Admin',
                'last_name': 'ilacaawi',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'email_verified': True,
                'is_verified': True,
            }
        )
        admin.set_password('admin123')
        admin.role = 'admin'
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()

        owner, created = User.objects.get_or_create(
            email='owner@caawi.so',
            defaults={
                'username': 'campaignowner',
                'first_name': 'Ahmed',
                'last_name': 'Hassan',
                'role': 'campaign_owner',
                'email_verified': True,
                'is_verified': True,
                'city': 'Hargeisa',
            }
        )
        owner.set_password('owner123')
        owner.save()

        categories_data = [
            ('Medical', 'Caafimaad', 'medical', 'HeartIcon'),
            ('Education', 'Waxbarasho', 'education', 'AcademicCapIcon'),
            ('Emergency', 'Degdeg', 'emergency', 'ExclamationTriangleIcon'),
            ('Family', 'Qoys', 'family', 'HomeIcon'),
            ('Mosque', 'Masaajid', 'mosque', 'BuildingLibraryIcon'),
            ('Business', 'Ganacsi', 'business', 'BriefcaseIcon'),
            ('Orphan', 'Agoon', 'orphan', 'UserGroupIcon'),
            ('Community', 'Bulsho', 'community', 'UsersIcon'),
        ]

        categories = {}
        for name, name_so, slug, icon in categories_data:
            cat, _ = Category.objects.get_or_create(
                slug=slug,
                defaults={'name': name, 'name_so': name_so, 'icon': icon}
            )
            categories[slug] = cat

        campaigns_data = [
            {
                'title': 'Help Fatima Get Life-Saving Surgery',
                'category': 'medical',
                'goal': 15000,
                'raised': 8750,
                'location': 'Hargeisa General Hospital',
                'city': 'Hargeisa',
                'is_verified': True,
                'is_featured': True,
                'is_emergency': True,
                'description': 'Fatima needs urgent heart surgery that can only be performed abroad.',
                'story': 'Fatima is a 12-year-old girl from Hargeisa who was diagnosed with a congenital heart defect. Her family cannot afford the $15,000 needed for surgery in India. Every donation brings her closer to a healthy life.',
            },
            {
                'title': 'Rebuild Al-Nur Primary School',
                'category': 'education',
                'goal': 25000,
                'raised': 12300,
                'location': 'Burao',
                'city': 'Burao',
                'is_verified': True,
                'is_featured': True,
                'description': 'Help us rebuild a primary school destroyed by floods.',
                'story': 'Al-Nur Primary School served 300 students before devastating floods destroyed the building. We need to rebuild classrooms, provide desks, and restore hope for these children.',
            },
            {
                'title': 'Support Orphan Children in Berbera',
                'category': 'orphan',
                'goal': 8000,
                'raised': 4200,
                'location': 'Berbera Orphanage',
                'city': 'Berbera',
                'is_verified': True,
                'description': 'Providing food, clothing, and education for 45 orphan children.',
                'story': 'The Berbera Orphanage cares for 45 children who have lost their parents. Your donation provides meals, school supplies, and a safe home.',
            },
            {
                'title': 'New Mosque for Borama Community',
                'category': 'mosque',
                'goal': 50000,
                'raised': 28500,
                'location': 'Borama',
                'city': 'Borama',
                'is_verified': True,
                'description': 'Building a new mosque to serve 500 worshippers.',
                'story': 'The growing Borama community needs a new mosque. This project will provide a place of worship, community gatherings, and Islamic education.',
            },
            {
                'title': 'Emergency Flood Relief - Gabiley',
                'category': 'emergency',
                'goal': 10000,
                'raised': 6500,
                'location': 'Gabiley',
                'city': 'Gabiley',
                'is_verified': True,
                'is_emergency': True,
                'description': 'Urgent relief for families affected by recent flooding.',
                'story': 'Heavy rains have displaced over 200 families in Gabiley. We need immediate funds for food, shelter, and clean water.',
            },
            {
                'title': 'Start a Tailoring Business for Widows',
                'category': 'business',
                'goal': 5000,
                'raised': 1800,
                'location': 'Hargeisa',
                'city': 'Hargeisa',
                'is_verified': False,
                'description': 'Empowering 10 widows with sewing machines and training.',
                'story': 'This micro-business initiative will provide 10 widows with sewing machines, fabric, and business training to become self-sufficient.',
            },
        ]

        for i, data in enumerate(campaigns_data):
            slug = data['title'].lower().replace(' ', '-')[:50]
            campaign, created = Campaign.objects.get_or_create(
                slug=slug,
                defaults={
                    'owner': owner,
                    'category': categories[data['category']],
                    'title': data['title'],
                    'description': data['description'],
                    'story': data['story'],
                    'goal_amount': Decimal(str(data['goal'])),
                    'raised_amount': Decimal(str(data['raised'])),
                    'deadline': timezone.now().date() + timedelta(days=30 + i * 5),
                    'location': data['location'],
                    'city': data['city'],
                    'cover_image': None,
                    'status': 'approved',
                    'is_verified': data['is_verified'],
                    'is_featured': data.get('is_featured', False),
                    'is_emergency': data.get('is_emergency', False),
                    'donor_count': 15 + i * 5,
                    'phone_number': '+252633000000',
                    'zaad_number': '633000000',
                }
            )

        self.stdout.write(self.style.SUCCESS('Seed data created successfully!'))
        self.stdout.write('Admin: admin@caawi.so / admin123')
        self.stdout.write('Owner: owner@caawi.so / owner123')

        from django.core.management import call_command
        call_command('seed_content')
