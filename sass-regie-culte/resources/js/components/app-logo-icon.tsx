import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 2h4v4h4v4h-4v4l13 10v3h-3v11h-9v-9h-6v9H8V27H5v-3l13-10v-4h-4V6h4z" />
        </svg>
    );
}
