from django.contrib import admin

from .models import BlogPost, ContactSubmission, FAQItem, HelpArticle, LegalSection, SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('support_email', 'support_phone', 'office_address')

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(FAQItem)
class FAQItemAdmin(admin.ModelAdmin):
    list_display = ('question', 'category_title', 'sort_order', 'is_published')
    list_filter = ('category_title', 'is_published')
    search_fields = ('question', 'answer')
    prepopulated_fields = {'slug': ('question',)}


@admin.register(HelpArticle)
class HelpArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'tag', 'sort_order', 'is_published')
    list_filter = ('tag', 'is_published')
    search_fields = ('title', 'summary', 'body')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'featured', 'published_at', 'is_published')
    list_filter = ('category', 'featured', 'is_published')
    search_fields = ('title', 'excerpt')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(LegalSection)
class LegalSectionAdmin(admin.ModelAdmin):
    list_display = ('page', 'title', 'sort_order')
    list_filter = ('page',)
    prepopulated_fields = {'section_id': ('title',)}


@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'status', 'created_at')
    list_filter = ('status', 'subject')
    search_fields = ('name', 'email', 'message')
    readonly_fields = ('created_at',)
