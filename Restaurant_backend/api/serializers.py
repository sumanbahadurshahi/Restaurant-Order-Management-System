from rest_framework import serializers
from .models import User, Category, Food, Order, OrderItem
from django.contrib.auth.hashers import make_password

class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='first_name', required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    username = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'name', 'phone', 'address', 'is_staff')
        read_only_fields = ('id', 'is_staff')


    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if not validated_data.get('username') and validated_data.get('email'):
            base_username = validated_data['email'].split('@')[0]
            username = base_username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}_{counter}"
                counter += 1
            validated_data['username'] = username
            
        user = User.objects.create(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class UserRegisterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='first_name', required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'name', 'phone', 'address')
        read_only_fields = ('id',)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        if not validated_data.get('username') and validated_data.get('email'):
            base_username = validated_data['email'].split('@')[0]
            username = base_username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}_{counter}"
                counter += 1
            validated_data['username'] = username

        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'description')

class FoodSerializer(serializers.ModelSerializer):
    category = serializers.CharField()  # Accept string name or return category name

    class Meta:
        model = Food
        fields = ('id', 'name', 'category', 'type', 'price', 'description', 'image', 'available')

    def to_representation(self, instance):
        repr_data = super().to_representation(instance)
        repr_data['category'] = instance.category.name if instance.category else 'Main Course'
        repr_data['price'] = float(instance.price)
        return repr_data

    def create(self, validated_data):
        cat_name = validated_data.pop('category', 'Main Course')
        cat, _ = Category.objects.get_or_create(name=cat_name)
        return Food.objects.create(category=cat, **validated_data)

    def update(self, instance, validated_data):
        if 'category' in validated_data:
            cat_name = validated_data.pop('category')
            cat, _ = Category.objects.get_or_create(name=cat_name)
            instance.category = cat
        return super().update(instance, validated_data)

class OrderItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='food_name')

    class Meta:
        model = OrderItem
        fields = ('id', 'name', 'price', 'quantity')
        read_only_fields = ('id',)

    def to_representation(self, instance):
        repr_data = super().to_representation(instance)
        repr_data['price'] = float(instance.price)
        return repr_data

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, required=False)
    customer_name = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)

    class Meta:
        model = Order
        fields = ('id', 'user_id', 'customer_name', 'email', 'items', 'subtotal', 'tax', 
                  'delivery_fee', 'total', 'status', 'address', 'phone', 'payment_method', 'created_at')
        read_only_fields = ('id', 'user_id', 'created_at')

    def to_representation(self, instance):
        repr_data = super().to_representation(instance)
        repr_data['subtotal'] = float(instance.subtotal)
        repr_data['tax'] = float(instance.tax)
        repr_data['delivery_fee'] = float(instance.delivery_fee)
        repr_data['total'] = float(instance.total)
        return repr_data

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        user = self.context['request'].user
        
        customer_name = validated_data.get('customer_name') or user.first_name or user.username
        email = validated_data.get('email') or user.email
        
        validated_data['customer_name'] = customer_name
        validated_data['email'] = email

        order = Order.objects.create(
            user=user,
            **validated_data
        )
        
        for item_data in items_data:
            OrderItem.objects.create(
                order=order,
                food_name=item_data.get('food_name') or item_data.get('name', 'Food Item'),
                price=item_data['price'],
                quantity=item_data['quantity']
            )
        return order

