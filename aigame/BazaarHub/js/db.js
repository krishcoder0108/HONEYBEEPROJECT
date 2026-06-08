/**
 * Database & Data Management
 */

/**
 * Database object for localStorage management
 */
const DB = {
  get users() {
    return JSON.parse(localStorage.getItem('bh_users') || '[]');
  },
  set users(v) {
    localStorage.setItem('bh_users', JSON.stringify(v));
  },
  get listings() {
    return JSON.parse(localStorage.getItem('bh_listings') || '[]');
  },
  set listings(v) {
    localStorage.setItem('bh_listings', JSON.stringify(v));
  },
  get currentUser() {
    return JSON.parse(localStorage.getItem('bh_current') || 'null');
  },
  set currentUser(v) {
    localStorage.setItem('bh_current', JSON.stringify(v));
  }
};

/**
 * Seed database with demo data
 */
function seedDemoData() {
  if (DB.listings.length > 0) return;

  // Create demo user
  const demoUser = {
    id: 'u_demo',
    name: 'Demo Seller',
    email: 'demo@bazaarhub.com',
    password: 'demo123',
    phone: '9876543210',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    joined: '2024-01-01'
  };

  if (!DB.users.find(u => u.email === demoUser.email)) {
    DB.users = [...DB.users, demoUser];
  }

  // Create demo listings
  const now = Date.now();
  const demos = [
    {
      type: 'product',
      title: 'iPhone 14 Pro Max 256GB',
      desc: 'Mint condition, 1 year old, with box and all accessories. Battery health 94%. Selling due to upgrade.',
      category: 'Electronics',
      subcategory: 'Mobile Phones',
      price: 72000,
      priceType: 'negotiable',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      area: 'Andheri West',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '📱',
      createdAt: now - 1000
    },
    {
      type: 'product',
      title: 'Honda City 2020 - Petrol',
      desc: 'Single owner, well maintained. 40000 km driven. Insurance valid till 2025. Full service history.',
      category: 'Vehicles',
      subcategory: 'Cars',
      price: 750000,
      priceType: 'negotiable',
      city: 'Delhi',
      state: 'Delhi',
      country: 'India',
      area: 'Dwarka',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '🚗',
      createdAt: now - 2000
    },
    {
      type: 'product',
      title: 'IKEA 3-Seater Sofa - Grey',
      desc: 'Bought 2 years ago. Moving out so selling. Very comfortable, no tears or stains. Self pickup preferred.',
      category: 'Furniture',
      subcategory: 'Sofas',
      price: 18000,
      priceType: 'fixed',
      city: 'Bangalore',
      state: 'Karnataka',
      country: 'India',
      area: 'Koramangala',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '🛋️',
      createdAt: now - 3000
    },
    {
      type: 'service',
      title: 'Web Development Services',
      desc: 'Professional website development. React, Node.js, full stack. Portfolios, ecommerce, business sites. Quick delivery.',
      category: 'Services',
      subcategory: 'IT & Tech',
      price: 15000,
      priceType: 'negotiable',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      area: 'HITEC City',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '💻',
      createdAt: now - 4000
    },
    {
      type: 'product',
      title: 'Samsung 55" 4K Smart TV',
      desc: 'Samsung Crystal UHD 2022 model. Barely used. Comes with original remote and wall mount stand.',
      category: 'Electronics',
      subcategory: 'TVs',
      price: 42000,
      priceType: 'negotiable',
      city: 'Chennai',
      state: 'Tamil Nadu',
      country: 'India',
      area: 'Anna Nagar',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '📺',
      createdAt: now - 5000
    },
    {
      type: 'service',
      title: 'Home Tutoring - Maths & Science',
      desc: 'Experienced teacher, 10+ years. Classes 6-12 CBSE/ICSE. Home visits available. Results guaranteed.',
      category: 'Education',
      subcategory: 'Tutoring',
      price: 2000,
      priceType: 'fixed',
      city: 'Pune',
      state: 'Maharashtra',
      country: 'India',
      area: 'Kothrud',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '📚',
      createdAt: now - 6000
    },
    {
      type: 'product',
      title: 'Royal Enfield Classic 350',
      desc: '2019 model, thunder black, 25000 km. All papers clear. New tyres installed. Minor scratches only.',
      category: 'Vehicles',
      subcategory: 'Motorcycles',
      price: 145000,
      priceType: 'negotiable',
      city: 'Jaipur',
      state: 'Rajasthan',
      country: 'India',
      area: 'Vaishali Nagar',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '🏍️',
      createdAt: now - 7000
    },
    {
      type: 'product',
      title: 'MacBook Air M2 - 8GB 256GB',
      desc: '6 months old. Works perfectly. Comes with charger. Space grey colour. No scratches.',
      category: 'Electronics',
      subcategory: 'Laptops',
      price: 88000,
      priceType: 'fixed',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      area: 'Bandra',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '💻',
      createdAt: now - 8000
    },
    {
      type: 'service',
      title: 'Professional Photography',
      desc: 'Events, weddings, portraits. 10 years experience. High resolution edited photos delivered within 48 hours.',
      category: 'Services',
      subcategory: 'Photography',
      price: 8000,
      priceType: 'negotiable',
      city: 'Delhi',
      state: 'Delhi',
      country: 'India',
      area: 'Lajpat Nagar',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '📷',
      createdAt: now - 9000
    },
    {
      type: 'product',
      title: '2BHK Apartment for Rent',
      desc: 'Spacious 2BHK, 3rd floor. Fully furnished. 24/7 water, parking included. Near metro station.',
      category: 'Real Estate',
      subcategory: 'Apartments',
      price: 22000,
      priceType: 'fixed',
      city: 'Bangalore',
      state: 'Karnataka',
      country: 'India',
      area: 'Whitefield',
      sellerId: 'u_demo',
      sellerName: 'Demo Seller',
      sellerPhone: '9876543210',
      icon: '🏠',
      createdAt: now - 10000
    }
  ];

  DB.listings = demos.map((d, i) => ({
    ...d,
    id: 'l_' + i,
    views: Math.floor(Math.random() * 500) + 50
  }));
}

/**
 * Categories with icons and subcategories
 */
const CATEGORIES = {
  'Electronics': {
    icon: '📱',
    subs: ['Mobile Phones', 'Laptops', 'TVs', 'Cameras', 'Tablets', 'Audio', 'Gaming']
  },
  'Vehicles': {
    icon: '🚗',
    subs: ['Cars', 'Motorcycles', 'Scooters', 'Trucks', 'Cycles', 'Auto Parts']
  },
  'Furniture': {
    icon: '🛋️',
    subs: ['Sofas', 'Beds', 'Tables', 'Chairs', 'Wardrobes', 'Decor']
  },
  'Real Estate': {
    icon: '🏠',
    subs: ['Apartments', 'Houses', 'Land', 'PG/Hostel', 'Commercial']
  },
  'Jobs': {
    icon: '💼',
    subs: ['IT & Software', 'Sales', 'Marketing', 'Teaching', 'Healthcare', 'Engineering']
  },
  'Services': {
    icon: '🛠️',
    subs: ['IT & Tech', 'Photography', 'Cleaning', 'Repairs', 'Beauty', 'Transportation']
  },
  'Education': {
    icon: '📚',
    subs: ['Tutoring', 'Online Courses', 'Books', 'Stationery']
  },
  'Fashion': {
    icon: '👗',
    subs: ["Men's Clothing", "Women's Clothing", 'Kids Wear', 'Shoes', 'Bags', 'Jewellery']
  },
  'Sports': {
    icon: '⚽',
    subs: ['Cricket', 'Football', 'Gym Equipment', 'Cycling', 'Swimming']
  },
  'Home Appliances': {
    icon: '🏠',
    subs: ['Washing Machine', 'Refrigerator', 'AC', 'Microwave', 'Mixer']
  }
};

/**
 * Location data - Countries, States, Cities
 */
const LOCATION_DATA = {
  'India': {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Kolhapur'],
    'Delhi': ['New Delhi', 'Dwarka', 'Rohini', 'Lajpat Nagar', 'Janakpuri'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol'],
    'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Pathankot'],
    'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala', 'Solan', 'Kullu'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur'],
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati']
  },
  'USA': {
    'California': ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
    'New York': ['New York City', 'Buffalo', 'Albany', 'Syracuse'],
    'Texas': ['Houston', 'Austin', 'Dallas', 'San Antonio']
  },
  'UK': {
    'England': ['London', 'Manchester', 'Birmingham', 'Leeds'],
    'Scotland': ['Edinburgh', 'Glasgow', 'Aberdeen']
  }
};

/**
 * Get all cities from location data
 */
function getAllCities() {
  const cities = new Set();
  Object.values(LOCATION_DATA).forEach(states => {
    Object.values(states).forEach(citiesArr => {
      citiesArr.forEach(c => cities.add(c));
    });
  });
  return [...cities].sort();
}
