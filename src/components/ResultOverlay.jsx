import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import '../styles/resultOverlay.css';

export default function ResultOverlay({ resultPayload, onClose }) {
    const [displayAura, setDisplayAura] = useState(0);
    const [isClosing, setIsClosing] = useState(false);
    const [showGlow, setShowGlow] = useState(true);
    const animationRef = useRef(null);

    const {
        mode = 'main',
        auraGained = 0,
        rankBefore,
        rankAfter,
        efficiencyPercent
    } = resultPayload || {};

    const duration = mode === 'main' ? 800 : 600;

    useEffect(() => {
        let startTime;
        const targetAura = Number(auraGained);

        const animate = (time) => {
            if (!startTime) startTime = time;
            const progress = (time - startTime) / duration;

            if (progress < 1) {
                // Ease out cubic
                const easeOut = 1 - Math.pow(1 - progress, 3);
                setDisplayAura(Math.round(easeOut * targetAura));
                animationRef.current = requestAnimationFrame(animate);
            } else {
                setDisplayAura(targetAura);
                if (mode === 'main') {
                    // Turn off static glow after 1 second for subtle competitive feel
                    setTimeout(() => setShowGlow(false), 1000);
                }
            }
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [auraGained, duration, mode]);

    // Auto-dismiss after 2.5s once animation completes
    useEffect(() => {
        const dismissTimer = setTimeout(() => {
            handleClose();
        }, duration + 2500);
        return () => clearTimeout(dismissTimer);
    }, [duration]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
        }, 200); // Matches CSS transition duration
    };

    let rankDeltaText = '';
    let rankDeltaClass = 'rank-neutral';

    if (rankBefore && rankAfter) {
        const delta = rankBefore - rankAfter; // Lower rank number is better
        if (delta > 0) {
            rankDeltaText = `Season Rank ↑ ${delta}`;
            rankDeltaClass = 'rank-up';
        } else if (delta < 0) {
            rankDeltaText = `Season Rank ↓ ${Math.abs(delta)}`;
            rankDeltaClass = 'rank-down';
        } else {
            rankDeltaText = `Rank Unchanged`;
        }
    } else if (rankAfter) {
        rankDeltaText = `New Rank: ${rankAfter}`;
        rankDeltaClass = 'rank-up';
    }

    const titleText = mode === 'main' ? 'AURA UPDATED' : 'SIDE MODE COMPLETE';

    const overlayContent = (
        <div className={`result-overlay-backdrop ${isClosing ? 'closing' : ''}`} onClick={handleClose}>
            <div className={`result-overlay-panel mode-${mode} ${isClosing ? 'closing' : ''}`} onClick={e => e.stopPropagation()}>
                <div className="overlay-title">{titleText}</div>

                <div className="overlay-aura-container">
                    <div className={`overlay-aura-number ${mode === 'main' && showGlow ? 'glow' : ''}`}>
                        +{displayAura}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>AURA</div>
                </div>

                {mode === 'side' && efficiencyPercent !== undefined && (
                    <div className="overlay-efficiency">
                        Efficiency: {efficiencyPercent}% {efficiencyPercent < 100 ? '(Diminishing Applied)' : ''}
                    </div>
                )}

                {rankDeltaText && (
                    <div className={`overlay-rank-delta ${rankDeltaClass}`}>
                        {rankDeltaText}
                    </div>
                )}
            </div>
        </div>
    );

    // Using document.body for Portal to guarantee overlay across all layouts
    return createPortal(overlayContent, document.body);
}
