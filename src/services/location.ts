import type { Coordinates } from "./types";


export function getCurrentLocation(): Promise<Coordinates> {

    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported by your browser."));
            return;
        }

        navigator.geolocation.getCurrentPosition(

            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },

            (error) => {

                if (error.code === 1) {
                    reject(new Error("Location permission was denied."));
                } else if (error.code === 2) {
                    reject(new Error("Unable to determine your location."));
                } else if (error.code === 3) {
                    reject(new Error("Location request timed out."));
                } else {
                    reject(new Error("Unable to retrieve your location."));
                }
            },

            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    });
}