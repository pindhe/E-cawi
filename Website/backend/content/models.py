from django.db import models


class SiteSettings(models.Model):
    """Singleton site-wide settings (pk=1)."""

    support_email = models.EmailField(default='support@caawi.so')
    support_phone = models.CharField(max_length=30, default='+252 63 456 7890')
    office_address = models.CharField(max_length=200, default='Hargeisa, East Africa')
    office_label = models.CharField(max_length=100, default='ilacaawi Headquarters')
    support_hours_weekdays = models.CharField(max_length=100, default='Saturday – Thursday, 8:00 AM – 6:00 PM')
    support_hours_friday = models.CharField(max_length=100, default='Friday — Closed')
    response_time = models.CharField(max_length=100, default='We reply within 24 hours')
    privacy_updated = models.DateField(null=True, blank=True)
    terms_updated = models.DateField(null=True, blank=True)
    about_mission = models.TextField(blank=True)
    about_tagline = models.CharField(max_length=300, blank=True)
    facebook_url = models.URLField(blank=True, default='https://facebook.com/ilacaawi')
    twitter_url = models.URLField(blank=True, default='https://twitter.com/ilacaawi')
    instagram_url = models.URLField(blank=True, default='https://instagram.com/ilacaawi')
    telegram_url = models.URLField(blank=True, default='https://t.me/ilacaawi')
    inquiry_types = models.JSONField(default=list, blank=True)

    class Meta:
        verbose_name = 'Site Settings'
        verbose_name_plural = 'Site Settings'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return 'Site Settings'


class FAQItem(models.Model):
    category_slug = models.SlugField(max_length=50)
    category_title = models.CharField(max_length=100)
    category_order = models.PositiveSmallIntegerField(default=0)
    slug = models.SlugField(max_length=80, unique=True)
    question = models.CharField(max_length=300)
    answer = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ['category_order', 'sort_order']
        verbose_name = 'FAQ Item'

    def __str__(self):
        return self.question


class HelpArticle(models.Model):
    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=200)
    summary = models.TextField()
    body = models.TextField(blank=True)
    tag = models.CharField(max_length=50, default='General')
    icon = models.CharField(max_length=50, default='document')
    link_href = models.CharField(max_length=200, blank=True)
    link_action = models.CharField(max_length=50, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ['sort_order']

    def __str__(self):
        return self.title


class BlogPost(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=250)
    excerpt = models.TextField()
    content = models.JSONField(default=list)
    category = models.CharField(max_length=50, default='News')
    cover_image = models.URLField(max_length=500, blank=True)
    featured = models.BooleanField(default=False)
    read_time_minutes = models.PositiveSmallIntegerField(default=5)
    published_at = models.DateField()
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def __str__(self):
        return self.title


class LegalSection(models.Model):
    class PageType(models.TextChoices):
        PRIVACY = 'privacy', 'Privacy Policy'
        TERMS = 'terms', 'Terms of Service'

    page = models.CharField(max_length=20, choices=PageType.choices)
    section_id = models.SlugField(max_length=80)
    title = models.CharField(max_length=200)
    content = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['page', 'sort_order']
        unique_together = [['page', 'section_id']]

    def __str__(self):
        return f'{self.page}: {self.title}'


class ContactSubmission(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'New'
        READ = 'read', 'Read'
        REPLIED = 'replied', 'Replied'

    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=120)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} — {self.subject}'
