/* ----------------------------------------------------------------
   Pixel icon helper.

   Cara pakai ikon dari vivcybericons.com:
   1. Buka situsnya, pilih ikon, klik "SVG" (atau "React") untuk copy.
   2. Tempel SVG-nya jadi komponen baru di file ini, contoh:

        export function IconHeart(props) {
          return (
            <svg viewBox="0 0 24 24" {...sizeProps(props)} fill="currentColor"
                 shapeRendering="crispEdges">
              ...path/rect hasil copy dari vivcybericons di sini...
            </svg>
          );
        }

   3. Pakai di mana saja: <IconHeart size={28} className="text-pink-500" />

   `fill="currentColor"` membuat warna ikut warna teks (className text-*).
   `shapeRendering="crispEdges"` menjaga sudut tetap tajam (khas pixel).

   Sambil menunggu kamu copy ikon vivcybericons, di bawah ada 3 ikon
   pixel buatan (check / star / lock) bergaya 8-bit yang sama.
------------------------------------------------------------------ */

export type PixelIconProps = {
  size?: number;
  className?: string;
};

function sizeProps({ size = 16, className }: PixelIconProps) {
  return { width: size, height: size, className };
}

// Render peta pixel: tiap "#" jadi satu kotak, spasi = kosong.
function PixelMap({
  map,
  ...props
}: PixelIconProps & { map: string[] }) {
  const cols = map[0].length;
  const rows = map.length;
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      {...sizeProps(props)}
    >
      {map.flatMap((row, y) =>
        [...row].map((c, x) =>
          c !== " " ? (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
          ) : null,
        ),
      )}
    </svg>
  );
}

const CHECK = [
  "       #",
  "      ##",
  "     ## ",
  "#   ##  ",
  "## ##   ",
  " ###    ",
  "  #     ",
];

const STAR = [
  "   ##   ",
  "   ##   ",
  "########",
  " ###### ",
  "  ####  ",
  " ##  ## ",
  "##    ##",
];

const LOCK = [
  "  ####  ",
  " #    # ",
  " #    # ",
  "########",
  "########",
  "###  ###",
  "########",
  "########",
];

const HOME = [
  "   ##   ",
  "  ####  ",
  " ###### ",
  "########",
  " ###### ",
  " #    # ",
  " # ## # ",
  " # ## # ",
];

const MAP = [
  "  ####  ",
  " ###### ",
  "##    ##",
  "## ## ##",
  "##    ##",
  " ###### ",
  "  ####  ",
  "   ##   ",
];

const TROPHY = [
  "########",
  "########",
  "##    ##",
  " ###### ",
  "  ####  ",
  "   ##   ",
  "  ####  ",
  " ###### ",
];

const USER = [
  "  ####  ",
  " ###### ",
  " ###### ",
  "  ####  ",
  "        ",
  " ###### ",
  "########",
  "########",
];

const CAR = [
  "        ",
  "  ####  ",
  " ###### ",
  "########",
  "########",
  "########",
  "########",
  " ##  ## ",
];

const COIN = [
  " ###### ",
  "########",
  "## ## ##",
  "## ## ##",
  "## ## ##",
  "## ## ##",
  "########",
  " ###### ",
];

const FLAME = [
  "   #    ",
  "  ##    ",
  "  ###   ",
  " ## ##  ",
  "## # ## ",
  "## # ## ",
  " ##### ",
  "  ###   ",
];

const MENU = [
  "########",
  "########",
  "        ",
  "########",
  "########",
  "        ",
  "########",
  "########",
];

const CLOSE = [
  "##    ##",
  "###  ###",
  " ###### ",
  "  ####  ",
  "  ####  ",
  " ###### ",
  "###  ###",
  "##    ##",
];

export const IconCheck = (p: PixelIconProps) => <PixelMap map={CHECK} {...p} />;
export const IconStar = (p: PixelIconProps) => <PixelMap map={STAR} {...p} />;
export const IconLock = (p: PixelIconProps) => <PixelMap map={LOCK} {...p} />;
export const IconHome = (p: PixelIconProps) => <PixelMap map={HOME} {...p} />;
export const IconMap = (p: PixelIconProps) => <PixelMap map={MAP} {...p} />;
export const IconTrophy = (p: PixelIconProps) => <PixelMap map={TROPHY} {...p} />;
export const IconUser = (p: PixelIconProps) => <PixelMap map={USER} {...p} />;
export const IconCoin = (p: PixelIconProps) => <PixelMap map={COIN} {...p} />;
export const IconCar = (p: PixelIconProps) => <PixelMap map={CAR} {...p} />;
export const IconFlame = (p: PixelIconProps) => <PixelMap map={FLAME} {...p} />;
export const IconMenu = (p: PixelIconProps) => <PixelMap map={MENU} {...p} />;
export const IconClose = (p: PixelIconProps) => <PixelMap map={CLOSE} {...p} />;
