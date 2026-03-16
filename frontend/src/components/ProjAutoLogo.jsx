const sizeMap = { sm: 120, md: 200, lg: 280, xl: 360 };

export default function ProjAutoLogo({ size = 'md', className = '' }) {
    const width = sizeMap[size] ?? 200;

    return (
        <img
            src="/projauto-logo.png"
            alt="ProjAuto - ECI product from Tecxed"
            width={width}
            style={{ display: 'inline-block', objectFit: 'contain' }}
            className={className}
        />
    );
}
