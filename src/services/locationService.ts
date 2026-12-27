import * as Location from 'expo-location';

import type { WeatherLocation } from '../types/weather';

export type DeviceLocationResult =
  | { status: 'granted'; location: WeatherLocation }
  | { status: 'denied'; message: string; messageKey: string }
  | { status: 'error'; message: string; messageKey: string };

export type LocationModuleLike = Pick<
  typeof Location,
  'requestForegroundPermissionsAsync' | 'getCurrentPositionAsync' | 'reverseGeocodeAsync'
>;

/**
 * Requests foreground location permission, reads GPS coordinates, and resolves a friendly city name.
 */
export async function getDeviceLocation(
  locationProvider: LocationModuleLike = Location,
): Promise<DeviceLocationResult> {
  try {
    const permission = await locationProvider.requestForegroundPermissionsAsync();

    if (permission.status !== Location.PermissionStatus.GRANTED) {
      return {
        status: 'denied',
        messageKey: 'errors.locationDenied',
        message:
          'Location permission was denied. Allow location access or search for a city to view live weather.',
      };
    }

    const position = await locationProvider.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude } = position.coords;

    let name = 'Current Location';
    let region = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;

    try {
      const places = await locationProvider.reverseGeocodeAsync({ latitude, longitude });
      const primary = places[0];
      if (primary) {
        name = primary.city || primary.subregion || primary.district || name;
        const regionParts = [primary.region, primary.country].filter(Boolean);
        if (regionParts.length > 0) {
          region = regionParts.join(', ');
        }
      }
    } catch {
      // Reverse geocoding can fail on emulators or offline; coordinates still work for weather lookup.
    }

    return {
      status: 'granted',
      location: {
        latitude,
        longitude,
        name,
        region,
        source: 'gps',
      },
    };
  } catch {
    return {
      status: 'error',
      messageKey: 'errors.locationError',
      message:
        'Unable to determine your device location. Please check GPS settings or search for a city.',
    };
  }
}
