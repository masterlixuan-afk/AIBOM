import React from 'react';
import { User } from 'lucide-react';
import { motion } from 'motion/react';

interface MessageProps {
  type: 'ai' | 'user';
  content: string;
}

export const MessageBubble = ({ type, content }: MessageProps) => {
  const isAI = type === 'ai';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className={`flex w-full mb-5 ${isAI ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`flex max-w-[88%] ${isAI ? 'flex-row' : 'flex-row-reverse'} items-start`}>
        {/* Bubble */}
        <div 
          className={`relative px-4 py-2.5 rounded-2xl text-[14.5px] leading-[1.6] break-words
            ${isAI 
              ? 'bg-white text-gray-800 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100' 
              : 'bg-[#0086E6] text-white shadow-[0_2px_8px_rgba(0,134,230,0.15)]'
            }`}
        >
          {content.split('\n').map((line, i) => (
            <div key={i} className={i > 0 ? 'mt-1' : ''}>{line}</div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
