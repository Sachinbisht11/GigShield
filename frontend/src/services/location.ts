import * as Location from "expo-location";

export const getUserLocation = async () => {
  try {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      return null;
    }

    let location = await Location.getCurrentPositionAsync({});

    // 🔥 CONVERT TO CITY NAME
    const address = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });

    const place = address[0];

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      city: place?.city || place?.district || "Unknown",
      region: place?.region || "",
    };

  } catch (error) {
    console.log("Location error:", error);
    return null;
  }
};