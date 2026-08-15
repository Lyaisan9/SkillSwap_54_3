import { Checkbox } from '@/shared/ui/Checkbox/Checkbox'
import { Radio } from '@/shared/ui/Radio/Radio'
import { Toggle } from '@/shared/ui/Toggle/Toggle'
import { useState } from 'react'
import { Select, Option } from '@/shared/ui/Select/Select'
import { BirthdayCalendar } from '@/shared/ui/BirthdayCalendar/BirthdayCalendar.'
import 'react-datepicker/dist/react-datepicker.css'
import '@/app/styles/global.css'

export default function CatalogPage() {
  const [birthDate, setBirthDate] = useState<Date | null>(null)
  const [isNotifications, setIsNotifications] = useState(false)

  const genderOptions: Option[] = [
    { value: 'male', label: 'Мужской' },
    { value: 'female', label: 'Женский' },
    { value: 'none', label: 'Не указан' },
  ]

  const categoryOptions: Option[] = [
    { value: 'business', label: 'Бизнес и карьера' },
    { value: 'art', label: 'Творчество и искусство' },
    { value: 'languages', label: 'Иностранные языки' },
    { value: 'health', label: 'Здоровье и лайфстайл' },
    { value: 'home', label: 'Дом и уют' },
  ]

  const [gender, setGender] = useState<string>('none')
  const [categories, setCategories] = useState<string[]>([])
  const [agreed, setAgreed] = useState(false)

  const [items, setItems] = useState([
    { id: 1, label: 'Английский', checked: false },
    { id: 2, label: 'Французский', checked: false },
    { id: 3, label: 'Немецкий', checked: false },
  ])

  const allChecked = items.every((item) => item.checked)
  const someChecked = items.some((item) => item.checked)

  const handleParentToggle = () => {
    setItems(items.map((item) => ({ ...item, checked: !allChecked })))
  }

  const handleChildToggle = (id: number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)))
  }

  const [selectedTheme, setSelectedTheme] = useState<string>('light')

  return (
    <main style={{ padding: 40 }}>
      <h1>UI Kit Demo</h1>

      <div>
        <h3>Дата рождения</h3>
        <BirthdayCalendar value={birthDate} onChange={setBirthDate} />
      </div>

      <div>
        <h3>Пол</h3>
        <Select
          options={genderOptions}
          value={gender}
          onChange={(val) => setGender(val as string)}
          placeholder="Не указан"
        />
      </div>

      <div>
        <h3>Категории</h3>
        <Select
          multiple
          value={categories}
          onChange={(val) => setCategories(val as string[])}
          placeholder="Выберите категорию"
        >
          {categoryOptions.map((opt) => (
            <Checkbox
              key={opt.value}
              checked={categories.includes(opt.value)}
              onChange={() => {
                setCategories((prev) =>
                  prev.includes(opt.value)
                    ? prev.filter((v) => v !== opt.value)
                    : [...prev, opt.value],
                )
              }}
              label={opt.label}
            />
          ))}
        </Select>
      </div>

      <div>
        <h3>Уведомления</h3>
        <Toggle checked={isNotifications} onChange={setIsNotifications} />
      </div>

      <div>
        <h3>Обычный чекбокс</h3>
        <Checkbox checked={agreed} onChange={setAgreed} label="Я согласен с условиями" />
      </div>

      <div>
        <h3>Родительский чекбокс</h3>
        <Checkbox
          checked={allChecked}
          indeterminate={someChecked && !allChecked}
          onChange={handleParentToggle}
          label="Все языки"
        />
        <div style={{ paddingLeft: 24, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((item) => (
            <Checkbox
              key={item.id}
              checked={item.checked}
              onChange={() => handleChildToggle(item.id)}
              label={item.label}
            />
          ))}
        </div>
      </div>

      <div>
        <h3>Radio</h3>
        <Radio label="Светлая тема" name="theme" checked={selectedTheme === 'light'} onChange={() => setSelectedTheme('light')} />
        <Radio label="Тёмная тема" name="theme" checked={selectedTheme === 'dark'} onChange={() => setSelectedTheme('dark')} />
        <Radio label="Системная тема" name="theme" checked={selectedTheme === 'system'} onChange={() => setSelectedTheme('system')} />
      </div>
    </main>
  )
}