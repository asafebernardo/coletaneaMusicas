import { QRCodeSVG } from "qrcode.react";

const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

export default function AppQrCode({
  value,
  size = 180,
  marginSize = 4,
  title,
  style,
  className,
  logoSrc: communityLogo = "",
}) {
  const logo = Math.max(28, Math.round(size * 0.22));
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level="H"
      marginSize={marginSize}
      title={title}
      style={style}
      className={className}
      imageSettings={{
        src: communityLogo || logoSrc,
        height: logo,
        width: logo,
        excavate: true,
      }}
    />
  );
}
