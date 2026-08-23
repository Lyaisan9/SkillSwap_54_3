import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";

import { fetchSkillById, fetchSkills } from "@/api/skills";
import { fetchUsers } from "@/api/users";
import { fetchCategories, type Category } from "@/api/categories";
import { useAppSelector } from "@/store/hooks";
import { UserCard } from "@/entities/user";
import { SkillCard } from "@/entities/skill/ui/SkillCard";
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from "@/entities/user/lib/mapSkillsToCard";

import { calculateAge } from "@/shared/lib/helpers";
import { Spinner } from "@/shared/ui/Spinner";
import { Button } from "@/shared/ui/Button";
import { Like } from "@/shared/ui/Like";
import { Modal } from "@/shared/ui/Modal";
import { ClockIcon } from "@/entities/user/ui/UserCard/icons";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { selectUserIsAuth } from "@/entities/auth/authSlice";
import { ROUTES, LOCAL_STORAGE_KEYS } from "@/shared/lib/constants";
import { SwapRequest, AuthUser } from "@/shared/types";

import shareIcon from "@/assets/Icons/share.svg";
import moreIcon from "@/assets/Icons/more-square.svg";
import exchangeSuccessIcon from "@/assets/Illustrations/exchange-success.svg";
import userCircleIcon from "@/assets/Illustrations/user-circle.svg"

import { Header } from "@/widgets/Header";
import { Footer } from "@/widgets/Footer/Footer";

import styles from "./SkillPage.module.css";

interface SkillPageSkill {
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

interface SkillPageUser {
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

export default function SkillPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Получаем статус авторизации пользователя из Redux
  const isAuth = useAppSelector(selectUserIsAuth);

  // Если в localStorage также хранится объект авторизованного пользователя (AuthUser), 
  // его можно достать для формирования fromUserId в SwapRequest:
  const [authUser] = useLocalStorage<AuthUser | null>(
    LOCAL_STORAGE_KEYS.AUTH_USER,
    null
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

  // Массив запросов обмена (SwapRequest[])
  const [requests, setRequests] = useLocalStorage<SwapRequest[]>(
    LOCAL_STORAGE_KEYS.REQUESTS,
    [],
  );

  // Проверяем, отправлял ли текущий пользователь запрос на этот навык
  const exchangeProposed = useMemo(() => {
    if (!id) return false;
    return requests.some(
      (req) => req.skillId === id && (!authUser || req.fromUserId === authUser.id)
    );
  }, [requests, id, authUser]);

  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id],
    );
  };

  const handleExchangeClick = () => {
    if (!isAuth) {
      setIsAuthModalOpen(true);
      return;
    }
    setIsExchangeModalOpen(true);
  };

  // Подтверждение обмена в модалке: создаем объект SwapRequest и сохраняем в localStorage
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

      // Добавляем новый запрос, если его еще нет
      if (!requests.some((req) => req.skillId === id)) {
        setRequests([...requests, newRequest]);
      }
    }
    setIsExchangeModalOpen(false);
  };

  const handleGoToLogin = () => {
    setIsAuthModalOpen(false);
    navigate(ROUTES.LOGIN, { state: { from: location.pathname } });
  };

  const loadData = async (currentId: string, isCancelled: () => boolean) => {
    try {
      const [rawSkill, rawSkills, rawUsers, rawCategories] =
        await Promise.all([
          fetchSkillById(currentId),
          fetchSkills(),
          fetchUsers(),
          fetchCategories(),
        ]);

      if (isCancelled()) return;

      setSkill((rawSkill as unknown as SkillPageSkill) ?? null);
      setSkills(rawSkills as unknown as SkillPageSkill[]);
      setUsers(rawUsers as unknown as SkillPageUser[]);
      setCategories(rawCategories);
    } catch (error) {
      console.error("Не удалось загрузить страницу навыка:", error);
    } finally {
      if (!isCancelled()) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;

    if (!id) {
      setIsLoading(false);
      return;
    }

    loadData(id, () => cancelled);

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

  const categoryName = useMemo(
    () =>
      categories.find((category) => category.id === skill?.categoryId)?.name ??
      "",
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

  const similarUsers = useMemo(
    () => users.filter((user) => user.id !== author?.id).slice(0, 4),
    [users, author],
  );

  if (isLoading) {
    return (
      <main className={styles.page}>
        <Spinner />
      </main>
    );
  }

  if (!skill || !author || !skillForCard) {
    return (
      <main className={styles.page}>
        <p>Навык не найден</p>
      </main>
    );
  }

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.hero}>
            <UserCard
              id={author.id}
              name={author.name}
              city={author.city}
              age={calculateAge(author.dateOfBirth)}
              avatarUrl={author.photo}
              avatarSize="large"
              description={author.about}
              showFavorite={false}
              showAction={false}
              canTeach={mapTeachSkillsToCard(author.skills, skillsById)}
              wantsToLearn={mapWantsToLearnToCard(
                author.wantsToLearn,
                categories,
              )}
            />
            <div className={styles.skillArea}>
              <div className={styles.skillActions}>
                <Like
                  active={favorites.includes(skill.id)}
                  onClick={() => toggleFavorite(skill.id)}
                />

                <button
                  type="button"
                  aria-label="Поделиться"
                >
                  <img src={shareIcon} alt="" />
                </button>

                <button
                  type="button"
                  aria-label="Дополнительные действия"
                >
                  <img src={moreIcon} alt="" />
                </button>
              </div>

              <SkillCard
                skill={skillForCard}
                subcategory={skill.subcategory}
                images={skill.imageUrl}
                variant="page"
                className={styles.skillCardPage}
                actionSlot={
                  exchangeProposed ? (
                    <div className={styles.exchangeProposed}>
                      <ClockIcon />
                      Обмен предложен
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={handleExchangeClick}
                    >
                      Предложить обмен
                    </Button>
                  )
                }
              />
            </div>
          </div>

          <section className={styles.similar}>
            <h2 className={styles.similarTitle}>Похожие предложения</h2>

            <div className={styles.similarList}>
              {similarUsers.map((user) => (
                <UserCard
                  key={user.id}
                  id={user.id}
                  name={user.name}
                  city={user.city}
                  age={calculateAge(user.dateOfBirth)}
                  avatarUrl={user.photo}
                  avatarSize="large"
                  canTeach={mapTeachSkillsToCard(user.skills, skillsById)}
                  wantsToLearn={mapWantsToLearnToCard(
                    user.wantsToLearn,
                    categories,
                  )}
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* 1. Модальное окно для НЕавторизованного пользователя */}
      {isAuthModalOpen && (
        <Modal
          onClose={() => setIsAuthModalOpen(false)}
          className={styles.exchangeModalShell}
        >
          <div className={styles.exchangeModal}>
            <img
              className={styles.exchangeModalIcon}
              src={userCircleIcon}
              alt=""
            />
            <h2 className={styles.exchangeModalTitle}>Вам необходимо войти</h2>
            <p className={styles.exchangeModalText}>
              Зарегистрируйтесь, если еще не успели
            </p>
            <Button variant="primary" onClick={handleGoToLogin}>
              Войти
            </Button>
          </div>
        </Modal>
      )}

      {/* 2. Модальное окно для авторизованного пользователя */}
      {isExchangeModalOpen && (
        <Modal
          onClose={() => setIsExchangeModalOpen(false)}
          className={styles.exchangeModalShell}
        >
          <div className={styles.exchangeModal}>
            <img
              className={styles.exchangeModalIcon}
              src={exchangeSuccessIcon}
              alt=""
            />
            <h2 className={styles.exchangeModalTitle}>Вы предложили обмен</h2>
            <p className={styles.exchangeModalText}>
              Теперь дождитесь подтверждения. Вам придёт уведомление
            </p>
            <Button variant="primary" onClick={handleConfirmExchange}>
              Готово
            </Button>
          </div>
        </Modal>
      )}

      <Footer />
    </>
  );
}
