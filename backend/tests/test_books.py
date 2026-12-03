def make(client, **overrides):
    payload = {"title": "Designing Data-Intensive Applications", "author": "Martin Kleppmann"}
    payload.update(overrides)
    return client.post("/api/books", json=payload)


def test_create_and_get(client):
    created = make(client)
    assert created.status_code == 201
    body = created.json()
    assert body["status"] == "want_to_read"
    assert client.get(f"/api/books/{body['id']}").json()["title"] == body["title"]


def test_validation_rejects_bad_input(client):
    assert make(client, title="").status_code == 422
    assert make(client, rating=9).status_code == 422
    assert make(client, status="nope").status_code == 422


def test_list_filters(client):
    make(client, title="Site Reliability Engineering", author="Google", status="reading")
    make(client, title="The Phoenix Project", author="Gene Kim")
    assert len(client.get("/api/books").json()) == 2
    assert len(client.get("/api/books", params={"status": "reading"}).json()) == 1
    assert len(client.get("/api/books", params={"q": "phoenix"}).json()) == 1


def test_update_and_delete(client):
    book_id = make(client).json()["id"]
    patched = client.patch(f"/api/books/{book_id}", json={"status": "finished", "rating": 5})
    assert patched.status_code == 200
    assert patched.json()["status"] == "finished"
    assert client.delete(f"/api/books/{book_id}").status_code == 204
    assert client.get(f"/api/books/{book_id}").status_code == 404
