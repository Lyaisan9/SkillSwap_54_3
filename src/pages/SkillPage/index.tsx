import { UserCard } from "@/entities/user";
import { SkillCard } from "@/entities/skill/ui/SkillCard";
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from "@/entities/user/lib/mapSkillsToCard";

import { useSkillPage } from "@/shared/hooks/useSkillPage";
import { calculateAge } from "@/shared/lib/helpers";
import { Spinner } from "@/shared/ui/Spinner";
import { Button } from "@/shared/ui/Button";
import { Like } from "@/shared/ui/Like";
import { Modal } from "@/shared/ui/Modal";
import { ClockIcon } from "@/entities/user/ui/UserCard/icons";
import shareIcon from "@/assets/Icons/share.svg";
import moreIcon from "@/assets/Icons/more-square.svg";
import exchangeSuccessIcon from "@/assets/Illustrations/exchange-success.svg";
import userCircleIcon from "@/assets/Illustrations/user-circle.svg";
import { Header } from "@/widgets/Header";
import { Footer } from "@/widgets/Footer/Footer";

import styles from "./SkillPage.module.css";

export default function SkillPage() {
  const {
    skill,
    categories,
    skillsById,
    author,
    similarUsers,
    skillForCard,
    isLoading,

    favorites,
    exchangeProposed,

    isAuthModalOpen,
    isExchangeModalOpen,

    toggleFavorite,
    handleExchangeClick,
    handleConfirmExchange,
    handleGoToLogin,
    handleGoHome,

    setIsAuthModalOpen,
    setIsExchangeModalOpen,
  } = useSkillPage();

  if (isLoading) {
    return (
      <main className={styles.page}>
        <Spinner />
      </main>
    );
  }

  if (!skill || !author || !skillForCard) {
    return (
      <>
        <Header />

        <main className={styles.page}>
          <Modal
            onClose={handleGoHome}
            className={styles.exchangeModalShell}
          >
            <div className={styles.exchangeModal}>
              <img
              className={styles.exchangeModalIcon}
              src={exchangeSuccessIcon}
              alt=""
            />
              <h2 className={styles.exchangeModalTitle}>
                Навык не найден
              </h2>

              <p className={styles.exchangeModalText}>
                Запрашиваемый Вами навык не найден
              </p>

              <Button
                variant="primary"
                onClick={handleGoHome}
              >
                На главную
              </Button>
            </div>
          </Modal>
        </main>

        <Footer />
      </>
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
              canTeach={mapTeachSkillsToCard(
                author.skills,
                skillsById,
              )}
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
            <h2 className={styles.similarTitle}>
              Похожие предложения
            </h2>

            {similarUsers.length > 0 ? (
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
                    canTeach={mapTeachSkillsToCard(
                      user.skills,
                      skillsById,
                    )}
                    wantsToLearn={mapWantsToLearnToCard(
                      user.wantsToLearn,
                      categories,
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className={styles.similarEmpty}>
                Похожих предложений пока нет
              </p>
            )}
          </section>
        </div>
      </main>

      {/*Модальное окно не авторизованного пользователя*/}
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

            <h2 className={styles.exchangeModalTitle}>
              Вам необходимо войти
            </h2>

            <p className={styles.exchangeModalText}>
              Зарегистрируйтесь, если еще не успели
            </p>

            <Button
              variant="primary"
              onClick={handleGoToLogin}
            >
              Войти
            </Button>
          </div>
        </Modal>
      )}

      {/*Модальное окно успешного предложения обмена*/}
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

            <h2 className={styles.exchangeModalTitle}>
              Вы предложили обмен
            </h2>

            <p className={styles.exchangeModalText}>
              Теперь дождитесь подтверждения. Вам придёт уведомление
            </p>

            <Button
              variant="primary"
              onClick={handleConfirmExchange}
            >
              Готово
            </Button>
          </div>
        </Modal>
      )}

      <Footer />
    </>
  );
}
