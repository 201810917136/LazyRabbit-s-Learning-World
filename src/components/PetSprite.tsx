import Image from "next/image";

type PetSpriteProps = {
  growthStage: number;
  size?: "sm" | "lg";
};

export function PetSprite({ growthStage, size = "sm" }: PetSpriteProps) {
  const clampedStage = Math.min(3, Math.max(1, growthStage));
  const dimensions = size === "lg" ? "h-44 w-44" : "h-24 w-24";

  return (
    <div
      className={`${dimensions} grid place-items-center overflow-hidden rounded-full bg-amber-100`}
    >
      <Image
        src={`/pets/sprout-${clampedStage}.svg`}
        alt="成长精灵"
        width={size === "lg" ? 160 : 88}
        height={size === "lg" ? 160 : 88}
        unoptimized
        loading="eager"
        className="h-[88%] w-[88%] object-contain"
      />
    </div>
  );
}
