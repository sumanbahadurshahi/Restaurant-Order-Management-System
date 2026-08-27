from django.core.management.base import BaseCommand
from api.models import User, Category, Food, Order, OrderItem
from django.utils import timezone
from datetime import timedelta

class Command(BaseCommand):
    help = 'Seeds initial database data with users, categories, foods, and sample orders'

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding database...")

        # 1. Create Users
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@restaurant.com',
                'first_name': 'System Admin',
                'phone': '+1 (555) 0199',
                'address': '100 Restaurant Row, Foodville',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin_user.set_password('admin123')
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()

        customer_user, created = User.objects.get_or_create(
            username='john_doe',
            defaults={
                'email': 'customer@restaurant.com',
                'first_name': 'John Doe',
                'phone': '+1 (555) 0123',
                'address': '456 Maple Ave, Springfield',
                'is_staff': False,
                'is_superuser': False,
            }
        )
        customer_user.set_password('customer123')
        customer_user.save()

        self.stdout.write(self.style.SUCCESS("Users created/updated: admin@restaurant.com, customer@restaurant.com"))

        # 2. Create Categories
        categories_data = [
            {'name': 'Breakfast', 'description': 'Start your day right with hearty morning meals'},
            {'name': 'Soups', 'description': 'Warm and comforting freshly simmered soups'},
            {'name': 'Pasta', 'description': 'Fresh, authentic Italian pasta dishes'},
            {'name': 'Main Course', 'description': 'Satisfying, flavorful and hearty chef specials'},
            {'name': 'Pizza', 'description': 'Crispy wood-fired pizzas with artisanal toppings'},
            {'name': 'Burgers', 'description': 'Gourmet flame-grilled burgers with house fries'},
        ]

        cat_objs = {}
        for cat in categories_data:
            obj, _ = Category.objects.get_or_create(
                name=cat['name'],
                defaults={'description': cat['description']}
            )
            cat_objs[cat['name']] = obj

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(cat_objs)} categories"))

        # 3. Create Foods
        foods_data = [
            {
                'id': 1, 'name': 'Pancakes', 'category': 'Breakfast', 'type': 'veg', 'price': 499,
                'description': 'Fluffy golden buttermilk pancakes served with maple syrup and fresh berries.',
                'image': 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 2, 'name': 'Chicken Soup', 'category': 'Soups', 'type': 'non_veg', 'price': 399,
                'description': 'Slow-simmered chicken broth with tender chicken strips, herbs, and fresh carrots.',
                'image': 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 3, 'name': 'Minestrone Soup', 'category': 'Soups', 'type': 'veg', 'price': 349,
                'description': 'Classic thick Italian soup loaded with seasonal vegetables, beans, and pasta in tomato broth.',
                'image': 'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 4, 'name': 'Spaghetti Carbonara', 'category': 'Pasta', 'type': 'non_veg', 'price': 999,
                'description': 'Creamy al dente spaghetti with crispy cured bacon, egg yolk emulsion, and aged parmesan.',
                'image': 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 5, 'name': 'Veg Alfredo Pasta', 'category': 'Pasta', 'type': 'veg', 'price': 899,
                'description': 'Rich garlic butter and parmesan cream sauce tossed with penne, broccoli, and mushrooms.',
                'image': 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 6, 'name': 'Chicken Alfredo Pasta', 'category': 'Pasta', 'type': 'non_veg', 'price': 1099,
                'description': 'Fettuccine in velvety alfredo sauce crowned with herb-grilled chicken breast slices.',
                'image': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 7, 'name': 'Paneer Butter Masala', 'category': 'Main Course', 'type': 'veg', 'price': 799,
                'description': 'Soft cottage cheese cubes cooked in a silky spiced tomato, cashew, and butter gravy.',
                'image': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 8, 'name': 'Chicken Biryani', 'category': 'Main Course', 'type': 'non_veg', 'price': 1199,
                'description': 'Fragrant basmati rice layered with marinated spiced chicken, caramelized onions, and saffron.',
                'image': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 9, 'name': 'Margherita Pizza', 'category': 'Pizza', 'type': 'veg', 'price': 649,
                'description': 'Authentic Neapolitan crust with San Marzano tomato sauce, fresh mozzarella, and sweet basil.',
                'image': 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 10, 'name': 'Pepperoni Pizza', 'category': 'Pizza', 'type': 'non_veg', 'price': 749,
                'description': 'Crispy crust loaded with generous slices of smoky pepperoni and melted mozzarella cheese.',
                'image': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 11, 'name': 'Veggie Burger', 'category': 'Burgers', 'type': 'veg', 'price': 499,
                'description': 'Crispy spiced vegetable patty topped with crunchy lettuce, tomato, and secret vegan aioli.',
                'image': 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 12, 'name': 'Chicken Burger', 'category': 'Burgers', 'type': 'non_veg', 'price': 599,
                'description': 'Juicy grilled chicken fillet with melted cheddar cheese, crisp pickles, and smoked chipotle mayo.',
                'image': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 13, 'name': 'Tomato Soup', 'category': 'Soups', 'type': 'veg', 'price': 299,
                'description': 'Roasted tomato and basil bisque garnished with crunchy herb croutons and a cream swirl.',
                'image': 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 14, 'name': 'Egg Sandwich', 'category': 'Breakfast', 'type': 'non_veg', 'price': 349,
                'description': 'Toasted multigrain bread layered with seasoned fluffy eggs, avocado slices, and microgreens.',
                'image': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 15, 'name': 'Mushroom Soup', 'category': 'Soups', 'type': 'veg', 'price': 349,
                'description': 'Creamy wild forest mushroom puree with hints of thyme and truffle oil infusion.',
                'image': 'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 16, 'name': 'Chicken Tikka Masala', 'category': 'Main Course', 'type': 'non_veg', 'price': 1199,
                'description': 'Char-grilled chicken chunks gently simmered in a fragrant, creamy and mildly spiced sauce.',
                'image': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 17, 'name': 'Cheese Omelette', 'category': 'Breakfast', 'type': 'non_veg', 'price': 399,
                'description': 'Three-egg folded omelette overflowing with melted cheddar and mozzarella cheese and fresh chives.',
                'image': 'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 18, 'name': 'Fettuccine Alfredo', 'category': 'Pasta', 'type': 'veg', 'price': 949,
                'description': 'Ribbons of fresh fettuccine enveloped in a rich, buttery Pecorino Romano and cream sauce.',
                'image': 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 19, 'name': 'Garlic Bread', 'category': 'Pizza', 'type': 'veg', 'price': 299,
                'description': 'Crusty artisan baguette brushed with roasted garlic butter, oregano, and melted mozzarella.',
                'image': 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 20, 'name': 'Fish and Chips', 'category': 'Main Course', 'type': 'non_veg', 'price': 1099,
                'description': 'Golden beer-battered fish fillets served with steakhouse chips, tartar dip, and lemon wedges.',
                'image': 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 21, 'name': 'Hash Browns', 'category': 'Breakfast', 'type': 'veg', 'price': 249,
                'description': 'Golden crisp shredded potato patties fried to perfection with sea salt and black pepper.',
                'image': 'https://images.unsplash.com/photo-1594998893017-36147cbcae05?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 22, 'name': 'Vegetable Soup', 'category': 'Soups', 'type': 'veg', 'price': 329,
                'description': 'Light and hearty garden vegetable soup seasoned with mild spices and freshly crushed garlic.',
                'image': 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 23, 'name': 'Egg Fried Rice', 'category': 'Main Course', 'type': 'non_veg', 'price': 599,
                'description': 'Wok-tossed aromatic jasmine rice with scrambled eggs, scallions, sweet peas, and soy glaze.',
                'image': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 24, 'name': 'Hawaiian Pizza', 'category': 'Pizza', 'type': 'non_veg', 'price': 799,
                'description': 'Sweet and savory delight with succulent smoked ham cubes, juicy pineapple chunks, and mozzarella.',
                'image': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
            {
                'id': 25, 'name': 'Pasta Primavera', 'category': 'Pasta', 'type': 'veg', 'price': 899,
                'description': 'Penne tossed with crisp spring vegetables, sun-dried tomatoes, extra virgin olive oil, and parmesan.',
                'image': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&auto=format&fit=crop&q=60',
                'available': True
            },
        ]

        for item in foods_data:
            cat_obj = cat_objs.get(item['category'])
            Food.objects.update_or_create(
                id=item['id'],
                defaults={
                    'name': item['name'],
                    'category': cat_obj,
                    'type': item['type'],
                    'price': item['price'],
                    'description': item['description'],
                    'image': item['image'],
                    'available': item['available']
                }
            )

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(foods_data)} food items"))

        # 4. Create Sample Orders for testing
        if not Order.objects.filter(user=customer_user).exists():
            order1 = Order.objects.create(
                user=customer_user,
                customer_name=customer_user.first_name or 'John Doe',
                email=customer_user.email,
                subtotal=1297.00,
                tax=130.00,
                delivery_fee=50.00,
                total=1477.00,
                status='Delivered',
                address=customer_user.address,
                phone=customer_user.phone,
                payment_method='Cash on Delivery',
                created_at=timezone.now() - timedelta(days=2)
            )
            OrderItem.objects.create(order=order1, food_name='Pancakes', price=499.00, quantity=2)
            OrderItem.objects.create(order=order1, food_name='Tomato Soup', price=299.00, quantity=1)

            order2 = Order.objects.create(
                user=customer_user,
                customer_name=customer_user.first_name or 'John Doe',
                email=customer_user.email,
                subtotal=1199.00,
                tax=120.00,
                delivery_fee=50.00,
                total=1369.00,
                status='Preparing',
                address=customer_user.address,
                phone=customer_user.phone,
                payment_method='Credit Card',
                created_at=timezone.now() - timedelta(hours=2)
            )
            OrderItem.objects.create(order=order2, food_name='Chicken Biryani', price=1199.00, quantity=1)

            self.stdout.write(self.style.SUCCESS("Seeded 2 initial sample orders"))

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
