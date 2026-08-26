import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";

import { fetchSkillById, fetchSkills } from "@/api/skills";
import { fetchUsers } from "@/api/users";
import { fetchCategories, type Category } from "@/api/categories";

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
import { LOCAL_STORAGE_KEYS, ROUTES } from "@/shared/lib/constants";
import { getAuthUser } from "@/features/auth/model/authUtils";
import {
  createSwapRequest,
  findActiveRequest,
} from "@/entities/request/lib/requestUtils";
import type { SwapRequest } from "@/shared/types";
import { AuthPromptModal } from "@/widgets/ExchangeModals";

import shareIcon from "@/assets/Icons/share.svg";
import moreIcon from "@/assets/Icons/more-square.svg";
import exchangeSuccessIcon from "@/assets/Illustrations/exchange-success.svg";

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

  const [skill, setSkill] = useState<SkillPageSkill | null>(null);
  const [skills, setSkills] = useState<SkillPageSkill[]>([]);
  const [users, setUsers] = useState<SkillPageUser[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [favorites, setFavorites] = useLocalStorage<string[]>(
    LOCAL_STORAGE_KEYS.FAVORITES,
    [],
  );
  const [requests, setRequests] = useLocalStorage<SwapRequest[]>(
    LOCAL_STORAGE_KEYS.REQUESTS,
    [],
  );
  const authUser = getAuthUser();
  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id],
    );
  };

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      if (!id) {
        setIsLoading(false);
        return;
      }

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
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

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

  const existingRequest = useMemo(() => {
    if (!authUser || !skill) return undefined;
    return findActiveRequest(requests, skill.id, authUser.id, skill.authorId);
  }, [requests, authUser, skill]);

  const exchangeProposed = Boolean(existingRequest);

  const handleProposeExchange = () => {
    if (authUser && skill && !existingRequest) {
      setRequests((current) => [
        ...current,
        createSwapRequest(skill.id, authUser.id, skill.authorId),
      ]);
    }

    setIsExchangeModalOpen(false);
  };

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
                      onClick={() => {
                        if (authUser) {
                          setIsExchangeModalOpen(true);
                        } else {
                          setIsAuthPromptOpen(true);
                        }
                      }}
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

            <Button variant="primary" onClick={handleProposeExchange}>
              Готово
            </Button>
          </div>
        </Modal>
      )}

      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        onLogin={() => {
          setIsAuthPromptOpen(false);
          navigate(ROUTES.LOGIN, { state: { from: location.pathname } });
        }}
      />

      <Footer />
    </>
  );
}