import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

/** Where Paystack sends the customer back to (moove://payment, or exp://… in Expo Go). */
export const paymentReturnUrl = () => Linking.createURL('payment');

/** Opens Paystack checkout in an in-app browser and resolves when the customer comes back. */
export async function openCheckout(authUrl) {
  const result = await WebBrowser.openAuthSessionAsync(authUrl, paymentReturnUrl());
  if (result.type === 'success' && result.url) {
    const { queryParams } = Linking.parse(result.url);
    return { returned: true, paid: queryParams?.paid === '1' };
  }
  return { returned: false, paid: false };
}
