export type Category = 'top' | 'bottom' | 'outerwear' | 'footwear' | 'headwear' | 'eyewear' | 'jewelry';

export interface ClothingItem {
  id: string;
  image_url: string;
  category: Category;
  label: string;
  color: string;
  wear_count: number;
  last_worn: string | null;
}

// Initial mock data
let wardrobeDb: ClothingItem[] = [
  // Casual & Everyday
  {
    id: 'item_1',
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
    category: 'top',
    label: 'White Cotton T-Shirt',
    color: 'White',
    wear_count: 5,
    last_worn: new Date().toISOString()
  },
  {
    id: 'item_2',
    image_url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&q=80',
    category: 'bottom',
    label: 'Blue Denim Ripped Jeans',
    color: 'Blue',
    wear_count: 12,
    last_worn: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'item_3',
    image_url: 'https://images.unsplash.com/photo-1727524366429-27de8607d5f6?q=80&w=2146&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    category: 'outerwear',
    label: 'Black Leather Jacket',
    color: 'Black',
    wear_count: 3,
    last_worn: null
  },
  {
    id: 'item_4',
    image_url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&q=80',
    category: 'footwear',
    label: 'Brown Leather Boots',
    color: 'Brown',
    wear_count: 8,
    last_worn: new Date().toISOString()
  },
  // Formal & Business
  {
    id: 'item_5',
    image_url: 'https://andcollar.com/cdn/shop/files/Artboard1_a083b218-10c5-44f3-a000-03ff5545d0bc_1024x1024.png?v=1768535444',
    category: 'top',
    label: 'Crisp White Button-up',
    color: 'White',
    wear_count: 2,
    last_worn: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'item_6',
    image_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80',
    category: 'outerwear',
    label: 'Navy Tailored Blazer',
    color: 'Navy Blue',
    wear_count: 4,
    last_worn: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'item_7',
    image_url: 'https://cdn2.propercloth.com/pic_tccp/696_eb686b706ab33c9fa050d72e5cf3a663_size6.jpg',
    category: 'bottom',
    label: 'Charcoal Dress Pants',
    color: 'Black',
    wear_count: 3,
    last_worn: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'item_8',
    image_url: 'https://www.cobbler-union.com/cdn/shop/files/Black-Wholecut-Oxford-Dress-6_1200x.png?v=1690878009',
    category: 'footwear',
    label: 'Black Oxford Shoes',
    color: 'Black',
    wear_count: 1,
    last_worn: null
  },
  // Weather Specific / Smart Casual
  {
    id: 'item_9',
    image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&q=80',
    category: 'outerwear',
    label: 'Gray Pullover Hoodie',
    color: 'Gray',
    wear_count: 15,
    last_worn: new Date().toISOString()
  },
  {
    id: 'item_10',
    image_url: 'https://i.ebayimg.com/images/g/QXgAAOSwZMtm-26L/s-l1200.jpg',
    category: 'outerwear',
    label: 'Yellow Waterproof Raincoat',
    color: 'Yellow',
    wear_count: 2,
    last_worn: null
  },
  {
    id: 'item_11',
    image_url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRvluahS9NNfL3zi4936Ypv-C9AhMoeNXiaICaqb1Uc-6GwyX9_6wXIv43P6apSCdWoPeDtqaALWqhu5ypRO_np2gvyzmzHSG9H0lx8S2u1UxDTnLkbuCGNUZJqmurzsSON-QZx-FQ&usqp=CAc',
    category: 'top',
    label: 'Burgundy Knit Sweater',
    color: 'Burgundy',
    wear_count: 6,
    last_worn: new Date(Date.now() - 10 * 86400000).toISOString()
  },
  {
    id: 'item_12',
    image_url: 'https://images.unsplash.com/photo-1597350584914-55bb62285896?q=80&w=1364',
    category: 'footwear',
    label: 'White Classic Sneakers',
    color: 'White',
    wear_count: 20,
    last_worn: new Date().toISOString()
  },
  // Extras
  {
    id: 'item_13',
    image_url: 'https://brooksreview.net/wp-content/uploads/2025/08/L1001380-scaled.jpeg',
    category: 'bottom',
    label: 'Khaki Chinos',
    color: 'Khaki',
    wear_count: 8,
    last_worn: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'item_14',
    image_url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&q=80',
    category: 'top',
    label: 'Lucky Cat Graphic Tee',
    color: 'White',
    wear_count: 5,
    last_worn: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'item_15',
    image_url: 'https://www.gliks.com/cdn/shop/files/47-hats-hitch-yankees-navy-B-FHTCH17GWP-NY-1.jpg?v=1737473621',
    category: 'headwear',
    label: 'Navy Baseball Cap',
    color: 'Navy Blue',
    wear_count: 12,
    last_worn: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: 'item_16',
    image_url: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQW-jF9hA0qaSjLKnQYzA7xL5vq1SdXMbLyrjSlrvPYZLon68NbcDhVeD69FoDV529YcL4Yy8GrwO0bw_Vl9FHsYYreCfFCPjGEzpeMCzlqC5o44hft5oYxUA',
    category: 'bottom',
    label: 'Blue Selvedge Denim Jeans',
    color: 'Blue',
    wear_count: 10,
    last_worn: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

export async function getWardrobeItems(): Promise<ClothingItem[]> {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 500));
  return [...wardrobeDb];
}

export async function addWardrobeItem(item: Omit<ClothingItem, 'id' | 'wear_count' | 'last_worn'>): Promise<ClothingItem> {
  await new Promise(r => setTimeout(r, 800));
  const newItem: ClothingItem = {
    ...item,
    id: `item_${Date.now()}`,
    wear_count: 0,
    last_worn: null
  };
  wardrobeDb.unshift(newItem);
  return newItem;
}

export async function wearItems(itemIds: string[]): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  wardrobeDb.forEach(item => {
    if (itemIds.includes(item.id)) {
      item.wear_count += 1;
      item.last_worn = new Date().toISOString();
    }
  });
}
