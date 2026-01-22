/**
 * Framer Motion animation variants for consistent animations across the app.
 */

import { Variants } from 'framer-motion';

// Message animation variants - staggered entrance for chat bubbles
export const messageVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 20,
        scale: 0.95
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 24
        }
    },
    exit: {
        opacity: 0,
        y: -10,
        transition: { duration: 0.2 }
    }
};

// User message - slides from right
export const userMessageVariants: Variants = {
    hidden: {
        opacity: 0,
        x: 50,
        scale: 0.9
    },
    visible: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 25
        }
    }
};

// Assistant message - slides from left
export const assistantMessageVariants: Variants = {
    hidden: {
        opacity: 0,
        x: -50,
        scale: 0.9
    },
    visible: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 25
        }
    }
};

// Staggered children animation
export const staggerContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

// Typing indicator - bouncing dots
export const typingIndicatorVariants: Variants = {
    animate: {
        y: [0, -8, 0],
        transition: {
            duration: 0.6,
            repeat: Infinity,
            ease: 'easeInOut'
        }
    }
};

// Slide in from bottom - for input area
export const slideInFromBottom: Variants = {
    hidden: {
        opacity: 0,
        y: 100
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 30
        }
    }
};

// Scale in - for buttons and quick replies
export const scaleIn: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.8
    },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 20
        }
    },
    tap: {
        scale: 0.95
    },
    hover: {
        scale: 1.05,
        transition: { duration: 0.2 }
    }
};

// Button hover animation
export const buttonVariants: Variants = {
    initial: { scale: 1 },
    hover: {
        scale: 1.02,
        transition: { duration: 0.2 }
    },
    tap: {
        scale: 0.98,
        transition: { duration: 0.1 }
    }
};

// Fade in with slight scale
export const fadeInScale: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.95
    },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.3,
            ease: 'easeOut'
        }
    }
};

// Modal/Dialog animation
export const modalVariants: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.9,
        y: 20
    },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 25
        }
    },
    exit: {
        opacity: 0,
        scale: 0.9,
        y: 20,
        transition: { duration: 0.2 }
    }
};

// Overlay/Backdrop
export const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 0.2 }
    },
    exit: {
        opacity: 0,
        transition: { duration: 0.2 }
    }
};

// Sidebar animation
export const sidebarVariants: Variants = {
    hidden: {
        x: -280,
        opacity: 0
    },
    visible: {
        x: 0,
        opacity: 1,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 30
        }
    },
    exit: {
        x: -280,
        opacity: 0,
        transition: { duration: 0.2 }
    }
};

// Dropdown menu
export const dropdownVariants: Variants = {
    hidden: {
        opacity: 0,
        y: -10,
        scale: 0.95
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 25
        }
    },
    exit: {
        opacity: 0,
        y: -10,
        scale: 0.95,
        transition: { duration: 0.15 }
    }
};

// Quick replies - staggered pill buttons
export const quickReplyContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.2
        }
    }
};

export const quickReplyItemVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 10,
        scale: 0.9
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 20
        }
    }
};

// Shake animation for errors
export const shakeVariants: Variants = {
    shake: {
        x: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.5 }
    }
};

// Success checkmark animation
export const checkmarkVariants: Variants = {
    hidden: {
        pathLength: 0,
        opacity: 0
    },
    visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
            pathLength: { duration: 0.5, ease: 'easeInOut' },
            opacity: { duration: 0.2 }
        }
    }
};

// Pulse glow for recording
export const pulseGlowVariants: Variants = {
    pulse: {
        scale: [1, 1.1, 1],
        opacity: [0.5, 0.8, 0.5],
        transition: {
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut'
        }
    }
};

// Voice waveform bar animation
export const waveformBarVariants: Variants = {
    animate: (i: number) => ({
        scaleY: [1, 1.5 + Math.random(), 1],
        transition: {
            duration: 0.4 + Math.random() * 0.2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.05
        }
    })
};

// Float animation for decorative elements
export const floatVariants: Variants = {
    animate: {
        y: [0, -10, 0],
        transition: {
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut'
        }
    }
};

// List item animation
export const listItemVariants: Variants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 24
        }
    }
};

// Accordion/Expand animation
export const accordionVariants: Variants = {
    collapsed: {
        height: 0,
        opacity: 0
    },
    expanded: {
        height: 'auto',
        opacity: 1,
        transition: {
            height: { duration: 0.3 },
            opacity: { duration: 0.2, delay: 0.1 }
        }
    }
};

// Spring config presets
export const springConfigs = {
    gentle: { stiffness: 120, damping: 20 },
    snappy: { stiffness: 400, damping: 25 },
    bouncy: { stiffness: 300, damping: 10 },
    stiff: { stiffness: 500, damping: 30 }
};
