import React, { useEffect, useState } from 'react';
import '../styles/pageTransition.css';

export default function PageTransition({ children }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // Small delay to ensure initial render is caught in DOM before applying 'entered' class
        const raf = requestAnimationFrame(() => {
            setMounted(true);
        });
        return () => cancelAnimationFrame(raf);
    }, []);

    return (
        <div className={`page-transition-wrapper ${mounted ? 'entered' : ''}`}>
            {children}
        </div>
    );
}
