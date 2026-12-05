import {Link} from 'react-router-dom';import {ShoppingCart} from 'lucide-react';import {useCart} from '../../context/CartContext';
export default function CartButton(){const {items}=useCart();return <Link to="/cart" aria-label={`Cart, ${items.length} items`} className="flex items-center gap-1 rounded-lg p-2 text-amber-400"><ShoppingCart size={20}/>{items.length}</Link>}
