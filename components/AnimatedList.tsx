"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
const AnimatedItem = ({ children, delay = 0, index, onMouseEnter, onClick }: any) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.1 });
    return (
        <motion.div
            ref={ref}
            data-index={index}
            onMouseEnter={onMouseEnter}
            onClick={onClick}
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={inView ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.95, opacity: 0, y: 16 }}
            transition={{ duration: 0.25, delay: Math.min(delay * (index % 3), 0.25) }}
            className="h-full cursor-pointer group"
        >
            {children}
        </motion.div>
    );
};

interface AnimatedListProps {
    items: any[];
    onItemSelect?: (item: any, index: number) => void;
    showGradients?: boolean;
    enableArrowNavigation?: boolean;
    className?: string;
    itemClassName?: string;
    displayScrollbar?: boolean;
    initialSelectedIndex?: number;
}

const AnimatedList = ({
    items = [],
    onItemSelect,
    enableArrowNavigation = false,
    className = '',
    initialSelectedIndex = -1
}: AnimatedListProps) => {
    const listRef = useRef<HTMLDivElement>(null);
    const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex);
    const [keyboardNav, setKeyboardNav] = useState(false);

    const navigate = useNavigate();

    const handleItemMouseEnter = useCallback((index: number) => {
        setSelectedIndex(index);
    }, []);

    const handleItemClick = useCallback(
        (item: any, index: number) => {
            setSelectedIndex(index);
            navigate(`/publications/${item.id}`);
            if (onItemSelect) {
                onItemSelect(item, index);
            }
        },
        [navigate, onItemSelect]
    );

    useEffect(() => {
        if (!enableArrowNavigation) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
                e.preventDefault();
                setKeyboardNav(true);
                setSelectedIndex(prev => Math.min(prev + 1, items.length - 1));
            } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
                e.preventDefault();
                setKeyboardNav(true);
                setSelectedIndex(prev => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter') {
                if (selectedIndex >= 0 && selectedIndex < items.length) {
                    e.preventDefault();
                    navigate(`/publications/${items[selectedIndex].id}`);
                    if (onItemSelect) {
                        onItemSelect(items[selectedIndex], selectedIndex);
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [items, selectedIndex, onItemSelect, enableArrowNavigation]);

    useEffect(() => {
        if (!keyboardNav || selectedIndex < 0 || !listRef.current) return;
        const container = listRef.current;
        const selectedItem = container.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
        if (selectedItem) {
            const extraMargin = 50;
            const containerScrollTop = container.scrollTop;
            const containerHeight = container.clientHeight;
            const itemTop = selectedItem.offsetTop;
            const itemBottom = itemTop + selectedItem.offsetHeight;
            if (itemTop < containerScrollTop + extraMargin) {
                container.scrollTo({ top: itemTop - extraMargin, behavior: 'smooth' });
            } else if (itemBottom > containerScrollTop + containerHeight - extraMargin) {
                container.scrollTo({
                    top: itemBottom - containerHeight + extraMargin,
                    behavior: 'smooth'
                });
            }
        }
        setKeyboardNav(false);
    }, [selectedIndex, keyboardNav]);

    return (
        <div className={`relative w-full ${className}`}>
            {items.length === 0 ? (
                <div className="text-center py-16 text-zinc-400 bg-black/30 rounded-3xl border border-white/5">
                    No articles found matching your search.
                </div>
            ) : (
                <div
                    ref={listRef}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2"
                >
                    {items.map((item, index) => (
                        <AnimatedItem
                            key={item.id || index}
                            key={item.id ? `${item.id}-${index}` : index}
                            delay={0.08}
                            index={index}
                            onMouseEnter={() => handleItemMouseEnter(index)}
                            onClick={() => handleItemClick(item, index)}
                        >
                            <motion.div
                                layoutId={`card-${item.title}`}
                                layoutId={`card-${item.id || index}`}
                                className={`h-full flex flex-col justify-between p-8 bg-black/40 backdrop-blur-md rounded-3xl border transition-all duration-300 hover:-translate-y-1 ${selectedIndex === index ? 'border-[#D4AF37] bg-black/60 shadow-[0_0_30px_rgba(212,175,55,0.12)]' : 'border-white/5 hover:border-[#D4AF37]/40'}`}
                            >
                                <div>
                                    <motion.h4 layoutId={`title-${item.title}`} className="text-xl md:text-2xl font-bold text-white mb-3 leading-snug group-hover:text-[#D4AF37] transition-colors line-clamp-3">{item.title}</motion.h4>
                                    <motion.p layoutId={`author-${item.title}`} className="text-[#D4AF37] font-medium text-sm mb-4 tracking-wide">{item.author}</motion.p>
                                    <motion.h4 layoutId={`title-${item.id || index}`} className="text-xl md:text-2xl font-bold text-white mb-3 leading-snug group-hover:text-[#D4AF37] transition-colors line-clamp-3">{item.title}</motion.h4>
                                    <motion.p layoutId={`author-${item.id || index}`} className="text-[#D4AF37] font-medium text-sm mb-4 tracking-wide">{item.author}</motion.p>
                                    <p className="text-zinc-400 text-sm md:text-base leading-relaxed mb-6 line-clamp-4">{item.abstract || item.excerpt}</p>
                                </div>
                                <motion.span layoutId={`button-${item.title}`} className="text-[#D4AF37] font-bold flex items-center gap-2 group-hover:gap-3 transition-all relative z-10 mt-auto pt-2">
                                <motion.span layoutId={`button-${item.id || index}`} className="text-[#D4AF37] font-bold flex items-center gap-2 group-hover:gap-3 transition-all relative z-10 mt-auto pt-2">
                                    <Link to={`/publications/${item.id}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-2 group-hover:gap-3">
                                        Read Full Paper <span className="text-xl">→</span>
                                    </Link>
                                </motion.span>
                            </motion.div>
                        </AnimatedItem>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AnimatedList;
