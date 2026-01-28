import React from 'react';
import { motion } from 'framer-motion';
import {
    Cloud,
    CloudRain,
    Sun,
    Wind,
    Droplets,
    TrendingUp,
    TrendingDown,
    Play,
    Maximize2,
    Download
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { cn } from '../../lib/utils';
import { Card } from '../ui/Card';

// Weather Component
export const WeatherCard: React.FC<{ data: any }> = ({ data }) => {
    if (data.error) return <div className="text-red-400 text-sm">{data.error}</div>;

    const getIcon = (condition: string) => {
        condition = condition.toLowerCase();
        if (condition.includes('rain')) return <CloudRain className="w-8 h-8 text-blue-400" />;
        if (condition.includes('cloud')) return <Cloud className="w-8 h-8 text-slate-400" />;
        return <Sun className="w-8 h-8 text-amber-400" />;
    };

    return (
        <Card variant="glass" padding="md" className="max-w-xs my-2">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h4 className="text-lg font-bold text-white">{data.location}</h4>
                    <p className="text-sm text-slate-400">{data.condition}</p>
                </div>
                {getIcon(data.condition)}
            </div>
            <div className="text-3xl font-bold text-white mb-4">
                {data.temperature}°C
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                    <Droplets className="w-3 h-3" /> {data.humidity}% Humidity
                </div>
                <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3" /> {data.wind_speed} km/h
                </div>
            </div>
        </Card>
    );
};

// Market/Finance Component
export const MarketCard: React.FC<{ data: any }> = ({ data }) => {
    if (data.error) return <div className="text-red-400 text-sm">{data.error}</div>;

    const isUp = data.change >= 0;

    return (
        <Card variant="glass" padding="md" className="max-w-xs my-2">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h4 className="text-lg font-bold text-white">{data.symbol}</h4>
                    <p className="text-xs text-slate-400 uppercase">{data.name}</p>
                </div>
                <div className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-bold",
                    isUp ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                )}>
                    {isUp ? "+" : ""}{data.percent_change}%
                </div>
            </div>

            <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-white">${data.price}</span>
                <span className={cn(
                    "text-sm font-medium",
                    isUp ? "text-emerald-400" : "text-red-400"
                )}>
                    {isUp ? <TrendingUp className="inline w-3 h-3" /> : <TrendingDown className="inline w-3 h-3" />}
                    {Math.abs(data.change)}
                </span>
            </div>

            <div className="h-16 w-full opacity-50">
                {/* Placeholder for real mini-chart */}
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                        { v: data.price - data.change * 0.8 },
                        { v: data.price - data.change * 0.5 },
                        { v: data.price - data.change * 0.2 },
                        { v: data.price }
                    ]}>
                        <Line
                            type="monotone"
                            dataKey="v"
                            stroke={isUp ? "#10b981" : "#ef4444"}
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};

// Image Generation Component
export const GeneratedImage: React.FC<{ data: any }> = ({ data }) => {
    if (data.error) return <div className="text-red-400 text-sm">{data.error}</div>;

    return (
        <div className="my-4 group relative max-w-lg">
            <motion.div
                className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <img
                    src={data.url}
                    alt={data.prompt}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Overlays */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs line-clamp-2 mb-2 italic">
                        "{data.prompt}"
                    </p>
                    <div className="flex items-center gap-2">
                        <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
                            <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
                            <Maximize2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

// Video Generation Component
export const GeneratedVideo: React.FC<{ data: any }> = ({ data }) => {
    if (data.url) {
        return (
            <Card variant="glass" padding="md" className="my-4 max-w-sm group cursor-pointer">
                <div className="relative rounded-xl overflow-hidden border border-white/10">
                    {/* Render as image/gif since most free APIs return previews */}
                    <img
                        src={data.url}
                        alt={data.prompt}
                        className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition-colors">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                            <Play className="w-5 h-5 text-white ml-1" />
                        </div>
                    </div>

                    <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-white font-medium">
                        Preview
                    </div>
                </div>
                <div className="mt-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        Video Generated
                        <span className="text-[10px] bg-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded">BETA</span>
                    </h4>
                    <p className="text-xs text-slate-400 italic line-clamp-1">"{data.prompt}"</p>
                </div>
            </Card>
        );
    }

    return (
        <Card variant="glass" padding="lg" className="my-4 flex flex-col items-center justify-center gap-4 text-center max-w-sm">
            <div className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center justify-center animate-pulse">
                <Play className="w-8 h-8 text-primary-400" />
            </div>
            <div>
                <h4 className="text-white font-bold mb-1">Generating Video...</h4>
                <p className="text-xs text-slate-400 italic">"{data.prompt}"</p>
            </div>
            <div className="w-full h-1 bg-dark-700 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-primary-500"
                    animate={{ x: [-100, 100] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    style={{ width: '30%' }}
                />
            </div>
            <p className="text-[10px] text-slate-500">{data.message || "Initializing creative engines..."}</p>
        </Card>
    );
};

// Main Tool Outputs Selector
export const ToolOutputs: React.FC<{ outputs: any[] }> = ({ outputs }) => {
    if (!outputs || outputs.length === 0) return null;

    return (
        <div className="flex flex-col gap-2">
            {outputs.map((out, i) => (
                <div key={i}>
                    {out.tool === 'get_weather' && <WeatherCard data={out.output} />}
                    {out.tool === 'get_market_data' && <MarketCard data={out.output} />}
                    {out.tool === 'generate_image' && <GeneratedImage data={out.output} />}
                    {out.tool === 'generate_video' && <GeneratedVideo data={out.output} />}
                </div>
            ))}
        </div>
    );
};
