/**
 * The homepage banner's little scene (round 2, ADR 0012, option A "Special delivery"): Ottie,
 * Lovewin's otter, hops in with a gift for Tambi's duck, who jumps for joy; hearts pop; Ottie
 * hops off; repeat. Pure CSS (`.delivery` in shell.css), still under Reduce motion. The art is
 * from each app's own sticker set (lovewin/src/lib/ottie/art, tambi public/mascot).
 */
export function MascotDelivery() {
  return (
    <span className="delivery" aria-hidden="true">
      <span className="delivery-heart">♥</span>
      <span className="delivery-heart">♥</span>
      <span className="delivery-heart">♥</span>
      <span className="delivery-ottie">
        {/* eslint-disable-next-line @next/next/no-img-element -- small fixed stickers; next/image adds nothing */}
        <img className="delivery-a" src="/images/mascots/ottie-gift.webp" alt="" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
        <img className="delivery-b" src="/images/mascots/ottie-laugh.webp" alt="" draggable={false} />
      </span>
      <span className="delivery-tambi">
        <span className="delivery-jump">
          {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
          <img className="delivery-a" src="/images/mascots/tambi-happy.webp" alt="" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
          <img className="delivery-b" src="/images/mascots/tambi-love.webp" alt="" draggable={false} />
        </span>
      </span>
    </span>
  );
}
