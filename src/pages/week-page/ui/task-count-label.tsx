import { useTranslation } from 'react-i18next';

interface Props {
  count: number;
}

/** Shows how many tasks the week has, with the plural form of the language */
export const TaskCountLabel = ({ count }: Props) => {
  const { t } = useTranslation();

  return (
    <span className="type-meta text-ink-muted">
      {t('week.taskCount', { count })}
    </span>
  );
};
