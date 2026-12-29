
const STORAGE_KEY = "careerTrackApplications";

function getApplications() {
    const data = localStorage.getItem(STORAGE_KEY);

    return data ? JSON.parse(data) : [];
}

function saveApplications(applications) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(applications)
    );
}
