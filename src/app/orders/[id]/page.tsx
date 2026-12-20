import { OrderScreen } from '@/features/orders/order-screen';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderScreen id={(await params).id} />;
}
