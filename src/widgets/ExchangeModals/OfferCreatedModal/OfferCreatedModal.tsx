import React from "react";
import { Modal } from "@/shared/ui/Modal";
import { Button } from "@/shared/ui/Button";
import styles from '../styles/ActionModal.module.css';

const CheckIcon: React.FC = () => (
  <svg
    width="77"
    height="77"
    viewBox="0 0 77 77"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M75.75 38.25C75.75 58.9607 58.9607 75.75 38.25 75.75C17.5393 75.75 0.75 58.9607 0.75 38.25C0.75 17.5393 17.5393 0.75 38.25 0.75C58.9607 0.75 75.75 17.5393 75.75 38.25Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M25.1006 39.0901L31.606 45.5957C33.508 47.4977 36.5917 47.4977 38.4935 45.5956L52.9358 31.1523"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export interface OfferCreatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

export const OfferCreatedModal: React.FC<OfferCreatedModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  if(!isOpen) return null;

  return (
    <Modal onClose={onClose} className={styles.modalDialog}>
      <div className={styles.container}>
        <div className={styles.iconWrapper}>
          <CheckIcon/>
        </div>
        <div className={styles.textAndButton}>
          <div className={styles.textBlock}>
            <h2 className={styles.title}>
              Ваше предложение создано
            </h2>
            <p className={styles.description}>
              Теперь вы можете предложить обмен
            </p>
          </div>
          <div className={styles.actions}>
            <Button
              variant="primary"
              className={styles.button}
              onClick={onConfirm}
            >
              Готово
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
