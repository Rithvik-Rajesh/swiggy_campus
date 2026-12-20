import { RestaurantScreen } from '@/features/restaurant/restaurant-screen';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <RestaurantScreen id={(await params).id} />;
}
