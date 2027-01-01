"use client";

/** Shows an amount in the currency the visitor picked. */
import { formatMoney, type Money } from "@/lib/config";
import { useCart } from "./CartProvider";

export default function Price({ money }: { money: Money }) {
  const { prefs } = useCart();
  return <>{formatMoney(money[prefs.currency], prefs.currency)}</>;
}
