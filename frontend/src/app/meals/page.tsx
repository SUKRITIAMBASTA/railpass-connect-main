"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Coffee, Pizza, Utensils, Star, ShoppingBag, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { motion } from "framer-motion";

export default function MealsPage() {
  const { data: meals, isLoading } = useQuery({
    queryKey: ["meals"],
    queryFn: () => api.public.getMeals(),
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 md:p-8 bg-background">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Hero Section */}
        <div className="relative h-[220px] rounded-[2.5rem] overflow-hidden group">
          <Image 
            src="https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1600&q=80" 
            alt="Railway Catering" 
            fill 
            className="object-cover brightness-[0.6] group-hover:scale-110 transition-transform duration-[2s]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <div className="absolute bottom-10 left-10 space-y-2">
            <Badge className="bg-primary text-primary-foreground mb-2">Premium Catering</Badge>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">On-Board Dining</h1>
            <p className="text-zinc-200 text-lg max-w-xl">
              From traditional Indian thalis to continental breakfasts, enjoy a world-class dining experience at your seat.
            </p>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {[
            { icon: Utensils, label: "All Meals" },
            { icon: Pizza, label: "Veg Thali" },
            { icon: Coffee, label: "Breakfast" },
            { icon: Heart, label: "Healthy" },
          ].map((cat, i) => (
            <Button key={i} variant="outline" className="rounded-full h-12 px-6 glass hover:bg-primary hover:text-primary-foreground gap-2 transition-all">
              <cat.icon className="h-4 w-4" /> {cat.label}
            </Button>
          ))}
        </div>

        {/* Meals Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 glass rounded-[2.5rem] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {meals?.map((meal: any, idx: number) => (
              <motion.div
                key={meal.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass rounded-[2.5rem] overflow-hidden border-white/10 hover:border-primary/40 transition-all duration-500 group flex flex-col"
              >
                <div className="relative h-56 w-full">
                   <img 
                    src={meal.image} 
                    alt={meal.name} 
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                   />
                   <div className="absolute top-4 right-4 h-10 w-10 glass rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-primary transition-colors">
                     <Heart className="h-5 w-5" />
                   </div>
                   <div className="absolute bottom-4 left-4">
                     <Badge className="bg-black/60 backdrop-blur-md border-white/10 text-[10px] font-bold tracking-widest uppercase">
                       Freshly Cooked
                     </Badge>
                   </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors">{meal.name}</h3>
                      <div className="flex flex-col items-end">
                        <span className="text-xl font-black text-primary">₹{meal.price}</span>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase">Incl. GST</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {meal.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 pt-6">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-current" /> 4.8 Rating
                    </div>
                    <div className="h-1 w-1 rounded-full bg-white/10" />
                    <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-tight">
                      <Clock className="h-3.5 w-3.5" /> 30-40 MIN
                    </div>
                  </div>

                  <Button className="w-full mt-6 rounded-2xl h-12 gradient-primary border-0 shadow-lg shadow-primary/20 gap-2 font-bold tracking-wide">
                    <ShoppingBag className="h-4 w-4" /> ADD TO TICKET
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <div className="bg-amber-500/5 p-6 rounded-2xl border border-amber-500/10 flex items-start gap-4">
           <Utensils className="h-6 w-6 text-amber-500 shrink-0" />
           <p className="text-xs text-amber-500/80 leading-relaxed font-medium">
             Note: Meal images are representative. Actual presentation may vary. All meals are prepared following strict FSSAI guidelines. 
             Pre-order your meals at least 2 hours before the scheduled departure of the train.
           </p>
        </div>
      </div>
    </div>
  );
}
