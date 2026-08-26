import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { fetchSkillById, fetchSkills } from "@/api/skills";
import { fetchUsers } from "@/api/users";
import { fetchCategories, type Category } from "@/api/categories";

import { useAppSelector } from "@/store/hooks";
import { selectUserIsAuth } from "@/entities/auth/authSlice";

import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { LOCAL_STORAGE_KEYS, ROUTES } from "@/shared/lib/constants";
import { AuthUser, SwapRequest } from "@/shared/types";

export interface SkillPageSkill {
  id: string;
  title: string;
  description: string;
  categoryId: number;
  subcategory: string;
  tags: string[];
  imageUrl: string[];
  authorId: string;
  createdAt: string;
  likesCount: number;
  learningType: "teach" | "learn";
}

export interface SkillPageUser {
  id: string;
  name: string;
  city: string;
  gender: string;
  dateOfBirth: string;
  photo: string;
  about: string;
  skills: string[];
  wantsToLearn: string[];
}

export const useSkillPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuth = useAppSelector(selectUserIsAuth);

  const [authUser] = useLocalStorage<AuthUser | null>(
    LOCAL_STORAGE_KEYS.AUTH_USER,
    null,
  );

  const [skill, setSkill] = useState<SkillPageSkill | null>(null);
  const [skills, setSkills] = useState<SkillPageSkill[]>([]);
  const [users, setUsers] = useState<SkillPageUser[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);

  const [favorites, setFavorites] = useLocalStorage<string[]>(
    LOCAL_STORAGE_KEYS.FAVORITES,
    [],
  );

  const [requests, setRequests] = useLocalStorage<SwapRequest[]>(
    LOCAL_STORAGE_KEYS.REQUESTS,
    [],
  );

  useEffect(() => {
    let cancelled = false;

    if (!id) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [rawSkill, rawSkills, rawUsers, rawCategories] =
          await Promise.all([
            fetchSkillById(id),
            fetchSkills(),
            fetchUsers(),
            fetchCategories(),
          ]);

        if (cancelled) return;

        setSkill((rawSkill as unknown as SkillPageSkill) ?? null);
        setSkills(rawSkills as unknown as SkillPageSkill[]);
        setUsers(rawUsers as unknown as SkillPageUser[]);
        setCategories(rawCategories);
      } catch (error) {
        console.error("Не удалось загрузить страницу навыка:", error);
        setSkill(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const skillsById = useMemo(
    () => Object.fromEntries(skills.map((item) => [item.id, item])),
    [skills],
  );

  const author = useMemo(
    () => users.find((user) => user.id === skill?.authorId),
    [users, skill],
  );

  const similarUsers = useMemo(() => {
    if (!skill) return [];

    const similarAuthorIds = [
      ...new Set(
        skills
          .filter(
            (item) =>
              item.subcategory === skill.subcategory &&
              item.authorId !== skill.authorId,
          )
          .map((item) => item.authorId),
      ),
    ];

    return similarAuthorIds
      .map((authorId) =>
        users.find((user) => user.id === authorId),
      )
      .filter(
        (user): user is SkillPageUser => Boolean(user),
      )
      .slice(0, 4);
  }, [skill, skills, users]);

  const categoryName = useMemo(
    () =>
      categories.find(
        (category) => category.id === skill?.categoryId,
      )?.name ?? "",
    [categories, skill],
  );

  const skillForCard = useMemo(
    () =>
      skill
        ? {
            id: skill.id,
            title: skill.title,
            description: skill.description,
            type: skill.learningType,
            category: categoryName,
            tags: skill.tags,
            imageUrl: null,
            authorId: skill.authorId,
            createdAt: skill.createdAt,
          }
        : null,
    [skill, categoryName],
  );

  const exchangeProposed = useMemo(() => {
    if (!id) return false;

    return requests.some(
      (req) =>
        req.skillId === id &&
        (!authUser || req.fromUserId === authUser.id),
    );
  }, [requests, id, authUser]);

  const toggleFavorite = (skillId: string) => {
    setFavorites((current) =>
      current.includes(skillId)
        ? current.filter((favoriteId) => favoriteId !== skillId)
        : [...current, skillId],
    );
  };

  const handleExchangeClick = () => {
    if (!isAuth) {
      setIsAuthModalOpen(true);
      return;
    }

    setIsExchangeModalOpen(true);
  };

  const handleConfirmExchange = () => {
    if (id && skill) {
      const now = new Date().toISOString();

      const newRequest: SwapRequest = {
        id: `req_${Date.now()}`,
        skillId: id,
        fromUserId: authUser?.id ?? "current_user",
        toUserId: skill.authorId,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };

      if (!requests.some((req) => req.skillId === id)) {
        setRequests([...requests, newRequest]);
      }
    }

    setIsExchangeModalOpen(false);
  };

  const handleGoToLogin = () => {
    setIsAuthModalOpen(false);

    navigate(ROUTES.LOGIN, {
      state: {
        from: location.pathname,
      },
    });
  };

  const handleGoHome = () => {
     navigate(ROUTES.HOME);
  }

  return {
    id,
    skill,
    skills,
    users,
    categories,
    isLoading,

    author,
    similarUsers,
    skillsById,
    categoryName,
    skillForCard,

    isAuth,
    exchangeProposed,

    favorites,
    isAuthModalOpen,
    isExchangeModalOpen,

    toggleFavorite,
    handleExchangeClick,
    handleConfirmExchange,
    handleGoToLogin,
    handleGoHome,

    setIsAuthModalOpen,
    setIsExchangeModalOpen,
  };
};
