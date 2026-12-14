import copy
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlparse

spec = importlib.util.spec_from_file_location("osu_map_sync", Path(__file__).with_name("sync-external.py"))
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


def fixture(map_id=2658411):
    return {"id": map_id, "user_id": 37255712, "title": "Mousou Happy End",
            "artist": "Nanawo Akari", "status": "wip", "bpm": 210,
            "last_updated": "2026-11-22T22:09:36Z", "beatmaps": [
                {"id": map_id + 10000000, "beatmapset_id": map_id, "version": "Delusion",
                 "difficulty_rating": 7.15582, "mode": "osu"}]}


class OsuMapTests(unittest.TestCase):
    def test_preserves_live_status_difficulties_and_new_beatmap_ids(self):
        result = sync.normalize_osu_mapset(fixture())
        self.assertEqual(result["status"], "wip")
        self.assertEqual(result["difficulties"][0]["name"], "Delusion")
        self.assertEqual(result["difficulties"][0]["stars"], 7.15582)
        self.assertEqual(result["updatedAt"], "2026-11-22T22:09:36Z")

    def test_rejects_wrong_owners_invalid_statuses_and_unsafe_numbers(self):
        changes = [("user_id", 1), ("id", "../secret"), ("id", 9007199254740992),
                   ("status", "unknown"), ("bpm", float("nan")), ("last_updated", "yesterday")]
        for key, value in changes:
            row = fixture(); row[key] = value
            with self.subTest(key=key), self.assertRaises((ValueError, TypeError)):
                sync.normalize_osu_mapset(row)
        for key, value in [("beatmapset_id", 42), ("id", -1), ("difficulty_rating", float("inf")), ("mode", "other")]:
            row = fixture(); row["beatmaps"][0][key] = value
            with self.subTest(difficulty_key=key), self.assertRaises(ValueError):
                sync.normalize_osu_mapset(row)

    def test_fetches_later_pages_and_does_not_truncate_the_catalog(self):
        requests = []
        def fetch(url):
            requests.append(url)
            parsed = urlparse(url)
            if not parsed.path.endswith("/pending"):
                return b"[]"
            offset = int(parse_qs(parsed.query)["offset"][0])
            rows = [fixture(value) for value in range(1000, 1050)] if offset == 0 else [fixture(1050)]
            return json.dumps(rows).encode()
        with patch.object(sync, "fetch", side_effect=fetch), patch.object(sync, "image", return_value="/external/cover.jpg"):
            result = sync.fetch_osu_maps({})
        self.assertEqual(len(result["maps"]), 51)
        self.assertTrue(any("offset=50" in url for url in requests))

    def test_selected_artwork_takes_precedence_over_upstream_urls(self):
        rows = [fixture(), fixture(2632746)]
        def fetch(url): return json.dumps(rows if "/pending?" in url else []).encode()
        with patch.object(sync, "fetch", side_effect=fetch), patch.object(sync, "image") as image:
            result = sync.fetch_osu_maps({})
        image.assert_not_called()
        self.assertEqual({row["id"]: row["cover"] for row in result["maps"]}, {
            2658411: "/osu/mousou-happy-end.jpg", 2632746: "/osu/deathoftheendless.png"})

    def test_status_changes_between_categories_do_not_duplicate_a_map(self):
        old = fixture(1000)
        newer = copy.deepcopy(old); newer.update(status="graveyard", last_updated="2026-12-01T00:00:00Z")
        def fetch(url):
            rows = [old] if "/pending?" in url else [newer] if "/graveyard?" in url else []
            return json.dumps(rows).encode()
        with patch.object(sync, "fetch", side_effect=fetch), patch.object(sync, "image", return_value="/external/cover.jpg") as image:
            result = sync.fetch_osu_maps({})
        self.assertEqual(len(result["maps"]), 1)
        self.assertEqual(result["maps"][0]["status"], "graveyard")
        image.assert_called_once()

    def test_category_failure_does_not_publish_a_partial_catalog(self):
        def fetch(url):
            if "/graveyard?" in url: raise HTTPError(url, 503, "Unavailable", {}, None)
            return json.dumps([fixture()] if "/pending?" in url else []).encode()
        with patch.object(sync, "fetch", side_effect=fetch), patch.object(sync, "image") as image:
            with self.assertRaises(HTTPError): sync.fetch_osu_maps({})
        image.assert_not_called()

    def test_incomplete_pending_list_keeps_the_previous_catalog(self):
        with patch.object(sync, "fetch", return_value=b"[]"), patch.object(sync, "image") as image:
            with self.assertRaisesRegex(ValueError, "Incomplete"):
                sync.fetch_osu_maps({}, expected_pending=8)
        image.assert_not_called()

    def test_mapping_failure_keeps_existing_profile_and_score_snapshots(self):
        user = {"id": 37255712, "username": "kizukii", "page": {"html": "<h2>Mapping</h2>Notes"},
                "avatar_url": "https://a.ppy.sh/37255712?123", "country": {"name": "United States"},
                "statistics": {key: 1 for key in ["global_rank", "country_rank", "pp", "hit_accuracy", "play_count"]}}
        with patch.object(sync, "fetch", return_value=b""), patch.object(sync, "Attributes") as attrs, \
             patch.object(sync, "image", return_value="/external/avatar.jpg"), \
             patch.object(sync, "fetch_osu_maps", side_effect=ValueError("Invalid catalog")), \
             patch.object(sync, "sync_osu_scores") as scores, patch.object(sync, "save_assets") as assets, \
             patch.object(sync, "write_json") as write:
            attrs.return_value.json.return_value = {"user": user, "current_mode": "osu"}
            with self.assertRaises(ValueError): sync.sync_osu()
        scores.assert_not_called(); assets.assert_not_called(); write.assert_not_called()


if __name__ == "__main__":
    unittest.main()
