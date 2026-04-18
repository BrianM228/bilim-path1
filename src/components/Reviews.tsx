import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Star, Send, ShieldAlert, Clock, UserCircle2 } from 'lucide-react';
import { Review, Student } from '../types';
import { moderateComment } from '../services/aiService';
import { cn } from '../lib/utils';

interface ReviewsProps {
  student: Student;
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

export function Reviews({ student, reviews, onAddReview }: ReviewsProps) {
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'rating'>('date');

  const filteredReviews = [...reviews].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    const moderation = await moderateComment(comment);

    const newReview: Review = {
      id: Date.now().toString(),
      targetId: student.schoolId,
      targetType: 'school',
      authorName: student.name,
      authorId: student.id,
      schoolId: student.schoolId,
      rating,
      comment: moderation.moderatedText,
      date: new Date().toISOString(),
      isModerated: true,
      isToxic: moderation.isToxic
    };

    onAddReview(newReview);
    setComment('');
    setRating(5);
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-black" />
            Что говорят о школе
          </h2>
          <p className="text-slate-400 font-medium text-sm mt-1">{student.schoolName}</p>
        </div>

        <div className="flex items-center gap-2 bg-[#F5F5F3] p-1 rounded-xl">
          <button 
            onClick={() => setSortBy('date')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
              sortBy === 'date' ? "bg-white text-black shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Clock className="w-3.5 h-3.5" /> Новые
          </button>
          <button 
            onClick={() => setSortBy('rating')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
              sortBy === 'rating' ? "bg-white text-black shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Star className="w-3.5 h-3.5" /> Лучшие
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0F0]">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex items-center gap-6">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ваша оценка</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none transition-transform hover:scale-110 active:scale-90"
                >
                  <Star className={cn(
                    "w-6 h-6 transition-colors",
                    rating >= star ? "text-amber-400 fill-amber-400" : "text-slate-200"
                  )} />
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Напишите честный отзыв об учителях, дисциплине и атмосфере..."
              className="w-full bg-[#f8f8f8] border border-[#eee] rounded-24px p-6 min-h-[140px] text-sm focus:border-black transition-all outline-none resize-none rounded-[24px]"
            />
            <div className="absolute bottom-4 right-6 flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <ShieldAlert className="w-3.5 h-3.5" /> AI Авто-модерация
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !comment.trim()}
              className="w-full md:w-auto px-10 py-4 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm"
            >
              {isSubmitting ? 'Модерация...' : 'Опубликовать мнение'}
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-[#F0F0F0] rounded-[32px]">
             <UserCircle2 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
             <p className="text-slate-400 text-sm italic">Станьте первым, кто оценит школу</p>
          </div>
        ) : (
          filteredReviews.map((r) => (
            <motion.div
              layout
              key={r.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "p-8 rounded-[32px] border transition-all",
                r.isToxic ? "bg-rose-50 border-rose-100" : "bg-white border-[#F0F0F0] hover:shadow-lg hover:shadow-slate-100"
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold overflow-hidden">
                    <img src={`https://picsum.photos/seed/${r.authorName}/100`} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{r.authorName}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">{new Date(r.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                   {[...Array(5)].map((_, i) => (
                     <Star key={i} className={cn("w-3 h-3", i < r.rating ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
                   ))}
                </div>
              </div>
              
              <div className="relative">
                {r.isToxic && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/80 backdrop-blur border border-rose-200 text-rose-600 rounded-lg text-[10px] font-bold uppercase tracking-wider mb-2">
                    <ShieldAlert className="w-3.5 h-3.5" /> Нарушение правил
                  </div>
                )}
                <p className={cn(
                  "text-sm leading-relaxed font-medium",
                  r.isToxic ? "text-rose-900 blur-[2px] select-none" : "text-slate-600"
                )}>
                  {r.comment}
                </p>
                {r.isToxic && (
                  <p className="text-[10px] text-rose-500 mt-2 italic font-bold">Отзыв скрыт системой безопасности.</p>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
