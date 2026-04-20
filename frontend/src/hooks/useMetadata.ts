"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const EMPTY_ARRAY: any[] = [];

export function useMetadata() {
  const { data: stations = EMPTY_ARRAY, isLoading: isLoadingStations } = useQuery({
    queryKey: ["metadata-stations"],
    queryFn: () => api.public.getStations(),
    staleTime: 5 * 60 * 1000, // 5 minutes (reduced from 24h to ensure fresh data during demos)
  });

  const { data: classes = EMPTY_ARRAY, isLoading: isLoadingClasses } = useQuery({
    queryKey: ["metadata-classes"],
    queryFn: () => api.public.getClasses(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  const { data: categories = EMPTY_ARRAY, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["metadata-categories"],
    queryFn: () => api.public.getCategories(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  const { data: genders = EMPTY_ARRAY, isLoading: isLoadingGenders } = useQuery({
    queryKey: ["metadata-genders"],
    queryFn: () => api.public.getGenders(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  const { data: priorities = EMPTY_ARRAY, isLoading: isLoadingPriorities } = useQuery({
    queryKey: ["metadata-priorities"],
    queryFn: () => api.public.getPriorities(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  const { data: meals = EMPTY_ARRAY, isLoading: isLoadingMeals } = useQuery({
    queryKey: ["metadata-meals"],
    queryFn: () => api.public.getMeals(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  return {
    stations,
    classes,
    categories,
    genders,
    priorities,
    meals,
    isLoading: 
      isLoadingStations || 
      isLoadingClasses || 
      isLoadingCategories || 
      isLoadingGenders || 
      isLoadingPriorities || 
      isLoadingMeals,
  };
}
