import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { LuCheck } from 'react-icons/lu';

import {
  type AppLocale,
  changeLocale,
  isAppLocale,
  SUPPORTED_LOCALES,
  useAppLocale,
} from '@/shared/i18n';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '../shadcn/dropdown-menu';

/** Language names, always written in the language itself */
export const LOCALE_NAMES: Record<AppLocale, string> = {
  en: 'English',
  ru: 'Русский',
};

interface Props {
  /** Element that opens the menu; it receives the trigger props and ref */
  children: ReactElement;
  align?: 'start' | 'center' | 'end';
}

/** Opens a list of interface languages and switches to the chosen one */
export const LanguageMenu = ({ children, align = 'end' }: Props) => {
  const { t } = useTranslation();
  const locale = useAppLocale();

  const handleValueChange = (value: string) => {
    if (isAppLocale(value)) void changeLocale(value);
  };

  return (
    <DropdownMenu>
      {/* The bare Radix trigger keeps the focus ring of the element passed in */}
      <DropdownMenuPrimitive.Trigger asChild>
        {children}
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuContent align={align} aria-label={t('header.language')}>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={handleValueChange}
        >
          {SUPPORTED_LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code}>
              <span className="flex size-4 shrink-0 items-center justify-center">
                {locale === code && (
                  <LuCheck
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.5}
                  />
                )}
              </span>
              {LOCALE_NAMES[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
