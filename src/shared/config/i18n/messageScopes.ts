import { omit, pick } from 'es-toolkit/compat'
import type { AbstractIntlMessages } from 'next-intl'

const SHELL = ['Cookies', 'Index.Offline']

const LANDING = ['LandingPage', 'Metadata.pages']

const PRICING = [
  'PricingPage',
  'LandingPage.header',
  'Metadata.pages',
  'Index.ProfileStyle',
  'Index.CubingMethod',
  'Index.MainColors'
]

const SERVER_ONLY = [
  'OpenGraphImage',
  'Index.NotFound',
  'Metadata.keywords',
  'Metadata.algorithm-set',
  'Index.AlgorithmsPage.guides',
  'Index.AlgorithmsPage.descriptions'
]

export function shellMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return pick(messages, SHELL)
}

export function landingMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return pick(messages, LANDING)
}

export function pricingMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return pick(messages, PRICING)
}

export function appMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return omit(messages, [...SHELL, ...SERVER_ONLY, 'LandingPage', 'PricingPage'])
}
