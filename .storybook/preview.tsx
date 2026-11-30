import type { Preview } from '@storybook/react-vite'
import '../src/styles/index.css'
import '../src/components/ui/tokens.css'
import './preview.css'

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
