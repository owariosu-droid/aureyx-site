import Image from "next/image";
import styles from "./ToolkitBanner.module.css";

type ToolkitBannerProps = {
  className?: string;
  sizes: string;
  preload?: boolean;
};

export default function ToolkitBanner({ className = "", sizes, preload = false }: ToolkitBannerProps) {
  return (
    <div className={`${styles.banner} ${className}`} aria-hidden="true">
      <Image
        className={styles.image}
        src="/tools/toolkit-area.png"
        width={2172}
        height={724}
        alt=""
        sizes={sizes}
        preload={preload}
      />
    </div>
  );
}
