from datetime import date

from django.core.management.base import BaseCommand

from content.models import BlogPost, FAQItem, HelpArticle, LegalSection, SiteSettings


class Command(BaseCommand):
    help = 'Seed content for marketing pages (FAQ, blog, help, legal, settings)'

    def handle(self, *args, **options):
        self.stdout.write('Seeding content...')

        settings_obj = SiteSettings.load()
        settings_obj.support_email = 'kharash420@gmail.com'
        settings_obj.support_phone = '+252 63 456 7890'
        settings_obj.office_address = 'Hargeisa, East Africa'
        settings_obj.office_label = 'ilacaawi Headquarters'
        settings_obj.support_hours_weekdays = 'Saturday – Thursday, 8:00 AM – 6:00 PM'
        settings_obj.support_hours_friday = 'Friday — Closed'
        settings_obj.response_time = 'We reply within 24 hours'
        settings_obj.privacy_updated = date(2026, 3, 1)
        settings_obj.terms_updated = date(2026, 3, 1)
        settings_obj.about_tagline = (
            "East Africa's trusted crowdfunding platform — connecting generous hearts "
            'with people who need help.'
        )
        settings_obj.about_mission = (
            'ilacaawi means "help" in Somali. We make fundraising accessible, transparent, '
            'and safe for communities across East Africa.'
        )
        settings_obj.inquiry_types = [
            'General Inquiry',
            'Campaign Support',
            'Donation Issue',
            'Account Help',
            'Partnership',
            'Press & Media',
        ]
        settings_obj.save()

        faq_data = [
            ('general', 'General', 0, [
                ('what-is-ilacaawi', 'What is ilacaawi?',
                 "ilacaawi is East Africa's trusted crowdfunding platform. We connect people who need financial help with donors who want to support medical, education, emergency, family, mosque, business, orphan, and community causes."),
                ('platform-fees', 'Does ilacaawi charge platform fees?',
                 'No. ilacaawi charges zero platform fees. 100% of your donation goes directly to the campaign you support. Payment providers may apply their own transaction fees.'),
                ('mobile', 'Is ilacaawi available on mobile?',
                 'Yes. ilacaawi works on any modern phone browser. You can search campaigns, donate with ZAAD or eDahab, and manage your account from your mobile device.'),
            ]),
            ('campaigns', 'Campaigns', 1, [
                ('create-campaign', 'How do I create a campaign?',
                 'Register an account, click "Start a Campaign", fill in your story, goal, deadline, and upload supporting documents. Submit for review — our team typically approves campaigns within 24–48 hours.'),
                ('verification', 'How are campaigns verified?',
                 'Our admin team reviews each submission. Medical campaigns may require hospital letters and National ID. Verified campaigns display a badge so donors know the case has been checked.'),
                ('approval-time', 'How long does campaign approval take?',
                 "Most campaigns are reviewed within 24–48 hours. Emergency campaigns are prioritized. You'll receive a notification once your campaign is approved or if changes are needed."),
            ]),
            ('donations', 'Donations', 2, [
                ('payment-methods', 'What payment methods are accepted?',
                 'We support ZAAD, eDahab, Premier Wallet, and bank transfer — all popular payment methods in East Africa. Choose your preferred method at checkout.'),
                ('anonymous', 'Can I donate anonymously?',
                 'Yes. When making a donation, check the "Donate Anonymously" option. Your name will not appear publicly on the campaign page.'),
                ('refunds', 'Can I get a refund?',
                 'Donations are generally final. If a campaign is found to be fraudulent after investigation, we work with payment providers on refund procedures. Contact support@caawi.so for assistance.'),
            ]),
            ('account', 'Account & Security', 3, [
                ('account-security', 'How is my data protected?',
                 'We use JWT authentication, encrypted connections (HTTPS), and secure password storage. We never share your personal data with third parties without consent.'),
                ('reset-password', 'I forgot my password. What do I do?',
                 'Click "Forgot Password" on the login page, enter your email, and follow the reset link sent to your inbox.'),
            ]),
        ]

        FAQItem.objects.all().delete()
        for cat_slug, cat_title, cat_order, items in faq_data:
            for i, (slug, question, answer) in enumerate(items):
                FAQItem.objects.create(
                    category_slug=cat_slug,
                    category_title=cat_title,
                    category_order=cat_order,
                    slug=slug,
                    question=question,
                    answer=answer,
                    sort_order=i,
                )

        help_data = [
            (
                'getting-started', 'Getting Started',
                'Create your account, verify your email, and explore the platform.',
                'Beginner', 'rocket', '', '',
                'Welcome to ilacaawi! Start by creating a free account with your name, email, and phone number.\n\n'
                'Once registered, browse campaigns on the home page or search by category — medical, education, emergency, and more.\n\n'
                'You can donate as a guest or logged-in user. Logged-in users can track donations, save campaigns, and create their own fundraisers.\n\n'
                'Visit the FAQ for quick answers, or contact support if you need personal assistance.',
            ),
            (
                'creating-campaigns', 'Creating Campaigns',
                'Write your story, set a goal, upload documents, and submit for review.',
                'Campaign Owner', 'megaphone', '', 'createCampaign',
                'Click "Start a Campaign" from the navigation menu. You will need a compelling title, category, goal amount, deadline, and location.\n\n'
                'Write an honest story explaining who you are helping and how funds will be used. Upload a cover photo and any verification documents (National ID, hospital letter, etc.).\n\n'
                'After submission, our team reviews your campaign within 24–48 hours. Emergency campaigns are prioritized. You will receive a notification when approved.\n\n'
                'Once live, share your campaign link on WhatsApp, Facebook, and Telegram to reach donors in your network.',
            ),
            (
                'making-donations', 'Making Donations',
                'Browse campaigns, choose an amount, and pay with ZAAD, eDahab, or bank.',
                'Donor', 'heart', '', '',
                'Find a campaign you want to support and click "Donate Now." Choose a preset amount or enter a custom one.\n\n'
                'Select your payment method: ZAAD, eDahab, bank transfer, or card. For mobile wallets, enter your phone number and confirm with your PIN and OTP.\n\n'
                'Guest donors must provide name and email for a receipt. Logged-in users can toggle email and SMS notifications in Settings.\n\n'
                'After payment, download your invoice from the thank-you page. 100% of your donation goes to the campaign.',
            ),
            (
                'payment-methods', 'Payment Methods',
                'Learn about ZAAD, eDahab, Premier Wallet, and bank transfer options.',
                'Payments', 'credit', '', '',
                'ilacaawi supports the payment methods most used in East Africa:\n\n'
                '• ZAAD — Enter your number, confirm PIN, then OTP to complete payment.\n'
                '• eDahab — Same secure mobile wallet flow as ZAAD.\n'
                '• Bank transfer — Use the provided account details and enter your transfer reference.\n'
                '• Card — Pay securely via Stripe for international donors.\n\n'
                'All payments are encrypted. You receive an email/SMS confirmation and can download a PDF receipt after donating.',
            ),
            (
                'verification', 'Verification Process',
                'Understand how we review and verify campaigns for donor trust.',
                'Trust & Safety', 'shield', '', '',
                'Every campaign on ilacaawi goes through admin review before donations open.\n\n'
                'We check the story for clarity and authenticity, verify documents when provided, and flag suspicious activity. Verified campaigns display a badge on their page.\n\n'
                'Medical campaigns often require hospital letters and National ID. We may request additional information before approval.\n\n'
                'If you see a campaign that looks fraudulent, use the Report button on the campaign page. Our team investigates every report.',
            ),
            (
                'account-settings', 'Account Settings',
                'Update your profile, password, notification preferences, and more.',
                'Account', 'cog', '', '',
                'Go to Settings from the user menu to manage your account.\n\n'
                'Update your profile photo, name, phone, city, and bio. Change your password anytime for security.\n\n'
                'Toggle email and SMS notifications for donation confirmations and campaign updates.\n\n'
                'If you forgot your password, use "Forgot Password" on the login page to reset via email.',
            ),
        ]

        HelpArticle.objects.all().delete()
        for i, row in enumerate(help_data):
            slug, title, summary, tag, icon, href, action, body = row
            HelpArticle.objects.create(
                slug=slug,
                title=title,
                summary=summary,
                body=body,
                tag=tag,
                icon=icon,
                link_href=href,
                link_action=action,
                sort_order=i,
            )

        blog_data = [
            {
                'slug': 'crowdfunding-changing-east-africa',
                'title': 'How Crowdfunding is Changing East Africa',
                'excerpt': 'From medical emergencies to school rebuilds, discover how community fundraising is transforming lives across Hargeisa, Burao, Berbera, and beyond.',
                'category': 'Impact',
                'featured': True,
                'read_time_minutes': 5,
                'published_at': date(2026, 3, 1),
                'cover_image': 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80&auto=format&fit=crop',
                'content': [
                    'Crowdfunding has emerged as a powerful tool for communities across East Africa. When traditional funding falls short, platforms like ilacaawi enable neighbors, diaspora communities, and strangers to come together for a common cause.',
                    'From emergency medical bills to school fees and mosque renovations, verified campaigns give donors confidence that their contributions reach real people with real needs.',
                    "What makes East Africa's crowdfunding unique is the deep sense of community obligation — deeqqa and wadajir — that drives people to give even when they themselves have limited means.",
                    'As ilacaawi grows, we remain committed to verification, transparency, and local payment methods so every donation reaches those who need it most.',
                ],
            },
            {
                'slug': 'successful-campaign-tips',
                'title': '7 Tips for a Successful Campaign',
                'excerpt': 'Learn proven strategies for writing compelling stories, setting realistic goals, and keeping donors engaged throughout your fundraiser.',
                'category': 'Tips',
                'featured': False,
                'read_time_minutes': 4,
                'published_at': date(2026, 2, 15),
                'cover_image': 'https://images.unsplash.com/photo-1532629345422-7515f3d4bb93?w=800&q=80&auto=format&fit=crop',
                'content': [
                    'Start with a clear, honest story. Donors connect with real people — share who you are helping and why it matters now.',
                    'Set a realistic goal backed by quotes or estimates when possible. Medical and education campaigns with documents tend to perform better.',
                    'Add a strong cover photo and update your campaign weekly. Progress posts keep donors engaged and encourage sharing.',
                    'Share on WhatsApp, Facebook, and Telegram. Most East Africa donations come through personal networks.',
                    'Thank every donor publicly (unless anonymous) and post milestone updates at 25%, 50%, and 100% funded.',
                ],
            },
            {
                'slug': 'meet-top-donors',
                'title': 'Meet Our Top Donors of 2026',
                'excerpt': 'Celebrating the generous individuals and families who have made the biggest impact in our community this year.',
                'category': 'Community',
                'featured': False,
                'read_time_minutes': 3,
                'published_at': date(2026, 2, 1),
                'cover_image': 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80&auto=format&fit=crop',
                'content': [
                    'Every month, ilacaawi donors prove that compassion knows no bounds. From students giving small amounts from their allowance to business owners sponsoring entire campaigns, our community continues to inspire.',
                    'Top donors often say the same thing: they give because someone they trust shared a campaign, and the verification badge gave them confidence.',
                    'Thank you to everyone who has donated, shared a campaign, or simply spread the word about ilacaawi.',
                ],
            },
            {
                'slug': 'zaad-edahab-integration',
                'title': 'Donating with ZAAD & eDahab: A Complete Guide',
                'excerpt': "Step-by-step instructions for making secure mobile money donations on ilacaawi using East Africa's most popular payment services.",
                'category': 'News',
                'featured': False,
                'read_time_minutes': 6,
                'published_at': date(2026, 1, 20),
                'cover_image': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80&auto=format&fit=crop',
                'content': [
                    'ZAAD and eDahab are the most widely used mobile money services in East Africa. ilacaawi integrates both so you can donate in seconds from your phone.',
                    'On the donate page, select your preferred wallet, enter your number, and confirm the OTP sent to your device. Your receipt is emailed instantly.',
                    'If you encounter payment issues, contact support@caawi.so with your transaction reference.',
                ],
            },
        ]

        BlogPost.objects.all().delete()
        for post in blog_data:
            BlogPost.objects.create(**post)

        privacy_sections = [
            ('introduction', 'Introduction', '<p>At ilacaawi ("we," "us," or "our"), we are committed to protecting your privacy. This Privacy Policy describes how we handle personal information when you use our website, mobile services, and crowdfunding platform at caawi.so.</p><p>By using ilacaawi, you agree to the collection and use of information in accordance with this policy.</p>'),
            ('collect', 'Information We Collect', '<p>We collect information you provide directly to us, including:</p><ul><li><strong>Account data:</strong> name, email, phone number, password, city, and profile photo</li><li><strong>Campaign data:</strong> story, goal amount, documents, National ID, hospital letters</li><li><strong>Donation data:</strong> amount, payment method, optional message, and receipt details</li><li><strong>Communications:</strong> messages you send to our support team</li></ul><p>We also automatically collect usage data such as IP address, browser type, pages visited, and device information.</p>'),
            ('use', 'How We Use Your Information', '<p>We use your information to:</p><ul><li>Process donations and send receipts</li><li>Review and verify campaigns</li><li>Send notifications about your account, campaigns, and donations</li><li>Improve platform security and prevent fraud</li><li>Respond to support requests</li><li>Comply with legal obligations</li></ul>'),
            ('sharing', 'Information Sharing', '<p>We do not sell your personal information. We may share data with payment processors, service providers, and legal authorities when required by law.</p><p>Campaign information you choose to make public is visible to all platform visitors.</p>'),
            ('security', 'Data Security', '<p>We implement industry-standard security measures including JWT authentication, HTTPS encryption, password hashing, and admin review workflows for campaign verification.</p>'),
            ('cookies', 'Cookies & Tracking', '<p>We use essential cookies to keep you logged in and remember your theme preferences. We do not use third-party advertising cookies.</p>'),
            ('rights', 'Your Rights', '<p>You may access, update, or request deletion of your personal information. Contact privacy@caawi.so to exercise these rights.</p>'),
            ('contact', 'Contact Us', '<p>For privacy-related questions, contact privacy@caawi.so or visit our Contact page.</p>'),
        ]

        terms_sections = [
            ('agreement', 'Agreement to Terms', '<p>Welcome to ilacaawi. These Terms of Service govern your access to and use of the ilacaawi crowdfunding platform, website, and related services.</p>'),
            ('eligibility', 'Eligibility', '<p>To use ilacaawi, you must be at least 18 years old (or have parental consent), provide accurate registration information, and comply with local fundraising regulations in East Africa.</p>'),
            ('campaigns', 'Campaign Guidelines', '<p>All campaign owners must provide truthful descriptions, upload required documents, use funds for the stated purpose, and post regular updates. ilacaawi may approve, reject, pause, or remove campaigns that violate these guidelines.</p>'),
            ('donations', 'Donations & Payments', '<p>Donations made through ilacaawi are generally final and non-refundable, except where a campaign is determined to be fraudulent following investigation.</p>'),
            ('fees', 'Fees', '<p>ilacaawi charges <strong>zero platform fees</strong>. 100% of donations go to the campaign. Payment providers may charge transaction fees independent of ilacaawi.</p>'),
            ('prohibited', 'Prohibited Conduct', '<p>Users may not create fake campaigns, impersonate others, use the platform for illegal activities, harass users, or attempt to circumvent security measures.</p>'),
            ('termination', 'Account Termination', '<p>We may suspend or terminate accounts that violate these Terms. You may delete your account at any time through settings.</p>'),
            ('liability', 'Limitation of Liability', '<p>ilacaawi provides a platform connecting donors and campaign owners. We do not guarantee campaign outcomes or the accuracy of campaign claims.</p>'),
            ('contact', 'Contact', '<p>Questions about these Terms? Contact legal@caawi.so or visit our Contact page.</p>'),
        ]

        LegalSection.objects.all().delete()
        for i, (sid, title, content) in enumerate(privacy_sections):
            LegalSection.objects.create(page='privacy', section_id=sid, title=title, content=content, sort_order=i)
        for i, (sid, title, content) in enumerate(terms_sections):
            LegalSection.objects.create(page='terms', section_id=sid, title=title, content=content, sort_order=i)

        self.stdout.write(self.style.SUCCESS('Content seeded successfully.'))
