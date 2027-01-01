--
-- PostgreSQL database dump
--

\restrict pteMocH7dlGHUTo9bRBufZj8h8oTJmljbI8o2wkCfYp3axjlmdczFjxHfOOWcLH

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2027-01-01 14:29:14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 248 (class 1255 OID 200677)
-- Name: create_comment(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_comment(IN p_member_id integer, IN p_review_id integer, IN p_parent_comment_id integer, IN p_comment_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling
    -- member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- review id must not be null
    IF p_review_id IS NULL THEN
        RAISE EXCEPTION 'Review ID is required.';
    END IF;

    -- review must exist
    IF NOT EXISTS (SELECT id FROM public.review WHERE id = p_review_id) THEN
        RAISE EXCEPTION 'Review % does not exist.', p_review_id;
    END IF;

    -- comment text must not be empty
    IF p_comment_text IS NULL OR TRIM(p_comment_text) = '' THEN
        RAISE EXCEPTION 'Comment text cannot be empty.';
    END IF;

    -- review's author cannot comment
    IF p_parent_comment_id IS NULL THEN
        IF EXISTS (
            SELECT id
            FROM public.review
            WHERE id = p_review_id
            AND member_id = p_member_id
        ) THEN
            RAISE EXCEPTION 'You cannot comment on your own review.';
        END IF;
    END IF;

    --  parent comment must not be null
    IF p_parent_comment_id IS NOT NULL THEN

        -- comment being replied under must exist
        IF NOT EXISTS (SELECT id FROM public.comment WHERE id = p_parent_comment_id) THEN
            RAISE EXCEPTION 'The comment you are replying to does not exist.';
        END IF;

        -- comment must be in the same review
        IF NOT EXISTS (
            SELECT id
            FROM public.comment
            WHERE id = p_parent_comment_id
              AND review_id = p_review_id
        ) THEN
            RAISE EXCEPTION 'The comment you are replying to is not in this review.';
        END IF;

    END IF;

    -- Insert query
    INSERT INTO public.comment (review_id, member_id, parent_comment_id, comment_text)
    VALUES (p_review_id, p_member_id, p_parent_comment_id, p_comment_text);

END;
$$;


--
-- TOC entry 245 (class 1255 OID 200578)
-- Name: create_review(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_review(IN p_member_id integer, IN p_product_id integer, IN p_rating integer, IN p_review_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Erorr handling
    -- member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- product id must not be null
    IF p_product_id IS NULL THEN
        RAISE EXCEPTION 'Product ID is required.';
    END IF;

    -- product must exist
    IF NOT EXISTS (SELECT id FROM public.product WHERE id = p_product_id) THEN
        RAISE EXCEPTION 'Product % does not exist.', p_product_id;
    END IF;

    -- rating must not be null
    IF p_rating IS NULL THEN
        RAISE EXCEPTION 'Rating is required.';
    END IF;

    -- rating must be between 1 and 5
    IF p_rating < 1 OR p_rating > 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;

    -- review text must not be empty
    IF p_review_text IS NULL OR TRIM(p_review_text) = '' THEN
        RAISE EXCEPTION 'Review text cannot be empty.';
    END IF;

    -- member must have completed an order for this product
    IF NOT EXISTS (
        SELECT so.id
        FROM public.sale_order so
        JOIN public.sale_order_item soi ON soi.sale_order_id = so.id
        WHERE so.member_id = p_member_id
        AND soi.product_id = p_product_id
        AND so.status = 'COMPLETED'
    ) THEN
        RAISE EXCEPTION 'You can only review a product from one of your completed orders.';
    END IF;

    -- member must not have reviewed this product already
    IF EXISTS (
        SELECT id
        FROM public.review
        WHERE member_id = p_member_id
        AND product_id = p_product_id
    ) THEN
        RAISE EXCEPTION 'You have already reviewed this product.';
    END IF;

    -- Insert query
    INSERT INTO public.review (member_id, product_id, rating, review_text)
    VALUES (p_member_id, p_product_id, p_rating, p_review_text);

END;
$$;


--
-- TOC entry 249 (class 1255 OID 200678)
-- Name: delete_comment(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_comment(IN p_member_id integer, IN p_comment_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling
    -- member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- comment id must not be null
    IF p_comment_id IS NULL THEN
        RAISE EXCEPTION 'Comment ID is required.';
    END IF;

    -- comment must exist
    IF NOT EXISTS (SELECT id FROM public.comment WHERE id = p_comment_id) THEN
        RAISE EXCEPTION 'Comment % does not exist.', p_comment_id;
    END IF;

    -- comment must belong to member
    IF NOT EXISTS (
        SELECT id
        FROM public.comment
        WHERE id = p_comment_id
        AND member_id = p_member_id
    ) THEN
        RAISE EXCEPTION 'You can only delete your own comments.';
    END IF;

    -- Delete query
    DELETE FROM public.comment
    WHERE id = p_comment_id;

END;
$$;


--
-- TOC entry 246 (class 1255 OID 200579)
-- Name: delete_review(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_review(IN p_member_id integer, IN p_review_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling
    -- member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- review id must not be null
    IF p_review_id IS NULL THEN
        RAISE EXCEPTION 'Review ID is required.';
    END IF;

    -- review must exist
    IF NOT EXISTS (SELECT id FROM public.review WHERE id = p_review_id) THEN
        RAISE EXCEPTION 'Review % does not exist.', p_review_id;
    END IF;

    -- review must belong to member
    IF NOT EXISTS (
        SELECT id
        FROM public.review
        WHERE id = p_review_id
          AND member_id = p_member_id
    ) THEN
        RAISE EXCEPTION 'You can only delete your own reviews.';
    END IF;

    -- Delete query
    DELETE FROM public.review WHERE id = p_review_id;

END;
$$;


--
-- TOC entry 247 (class 1255 OID 200676)
-- Name: get_comments(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_comments(p_review_id integer) RETURNS TABLE(comment_id integer, review_id integer, member_id integer, username character varying, parent_comment_id integer, comment_text text, created_at timestamp without time zone)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling
    -- review id must not be null
    IF p_review_id IS NULL THEN
        RAISE EXCEPTION 'Review ID is required.';
    END IF;

    -- review must exist
    IF NOT EXISTS (SELECT id FROM public.review WHERE id = p_review_id) THEN
        RAISE EXCEPTION 'Review % does not exist.', p_review_id;
    END IF;

    -- return data
    RETURN QUERY
    SELECT
	c.id,                  
	c.review_id,
	c.member_id,
	m.username,
	c.parent_comment_id,   
	c.comment_text,
	c.created_at
    FROM public.comment c
    JOIN public.member m ON c.member_id = m.id
    WHERE c.review_id = p_review_id
    ORDER BY c.created_at, c.id;   

END;
$$;


--
-- TOC entry 244 (class 1255 OID 200455)
-- Name: get_reviews(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_reviews(p_member_id integer) RETURNS TABLE(review_id integer, product_id integer, product_name character varying, rating integer, review_text text, updated_at timestamp without time zone)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling 
    -- member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
		RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- return data
    RETURN QUERY
    SELECT
	r.id,            
	r.product_id,
	p.name,          
	r.rating,
	r.review_text,
	r.updated_at
    FROM public.review r
    JOIN public.product p ON r.product_id = p.id
    WHERE r.member_id = p_member_id
    ORDER BY r.updated_at DESC;

END;
$$;


--
-- TOC entry 251 (class 1255 OID 201262)
-- Name: get_sale_order_summary(date, date, character, character varying, character varying, character varying, character varying, date, date); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_sale_order_summary(p_start_date date, p_end_date date, p_gender character, p_category character varying, p_status character varying, p_sort_by character varying, p_group_by character varying, p_dob_start date, p_dob_end date) RETURNS TABLE(group_name character varying, total_orders bigint, total_quantity numeric, total_spending numeric, avg_order_value numeric, latest_order_date timestamp without time zone, order_id integer, product_name character varying, gender character, category character varying, unit_price numeric, status character varying)
    LANGUAGE plpgsql
    AS $$
DECLARE
    no_order_id INTEGER;
    no_text VARCHAR;
    no_gender CHAR;
    no_price NUMERIC;
    one_order BIGINT := 1;
    no_average NUMERIC;
BEGIN
    -- Error handling
    IF p_start_date IS NOT NULL AND p_end_date IS NOT NULL
       AND p_start_date > p_end_date THEN
        RAISE EXCEPTION 'Start date cannot be after end date.';
    END IF;

    IF p_dob_start IS NOT NULL AND p_dob_end IS NOT NULL
       AND p_dob_start > p_dob_end THEN
        RAISE EXCEPTION 'Born From date cannot be after Born To date.';
    END IF;

    IF p_gender IS NOT NULL AND p_gender NOT IN ('M', 'F') THEN
        RAISE EXCEPTION 'Invalid gender: %. Use M or F.', p_gender;
    END IF;

    IF p_category IS NOT NULL
       AND NOT EXISTS (SELECT id FROM public.product WHERE product_type = p_category) THEN
        RAISE EXCEPTION 'Product category % does not exist.', p_category;
    END IF;

    IF p_status IS NOT NULL
       AND p_status NOT IN ('COMPLETED', 'PACKING', 'CANCELLED') THEN
        RAISE EXCEPTION 'Invalid order status: %.', p_status;
    END IF;

    IF p_sort_by IS NOT NULL
       AND p_sort_by NOT IN ('latest_order', 'total_orders', 'quantity', 'total_spending', 'group_name') THEN
        RAISE EXCEPTION 'Invalid sort option: %.', p_sort_by;
    END IF;

    IF p_group_by IS NOT NULL
       AND p_group_by NOT IN ('product', 'category', 'member', 'age_group') THEN
        RAISE EXCEPTION 'Invalid group by option: %.', p_group_by;
    END IF;

    -- no grouping (default)
    IF p_group_by IS NULL THEN

        RETURN QUERY
        SELECT
            m.username,
            one_order,
            soi.quantity,
            soi.quantity * p.unit_price,
            no_average,
            so.order_datetime,
            so.id,
            p.name,
            m.gender,
            p.product_type,
            p.unit_price,
            so.status
        FROM sale_order so
        JOIN member m ON so.member_id = m.id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_status IS NULL OR so.status = p_status)
            AND (p_dob_start IS NULL OR m.dob >= p_dob_start)
            AND (p_dob_end IS NULL OR m.dob <= p_dob_end)
        ORDER BY
            CASE WHEN p_sort_by = 'total_spending' THEN soi.quantity * p.unit_price END DESC,
            CASE WHEN p_sort_by = 'quantity' THEN soi.quantity END DESC,
            CASE WHEN p_sort_by = 'group_name' THEN m.username END ASC,
            so.order_datetime DESC,
            so.id;

    -- group by product
    ELSIF p_group_by = 'product' THEN

        RETURN QUERY
        SELECT
            p.name,
            COUNT(DISTINCT so.id),
            COALESCE(SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(ROUND(
                COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0)
                / NULLIF(COUNT(DISTINCT so.id) FILTER (WHERE so.status <> 'CANCELLED'), 0),
                2
            ), 0),
            MAX(so.order_datetime),
            no_order_id, no_text, no_gender, no_text, no_price, no_text
        FROM sale_order so
        JOIN member m ON so.member_id = m.id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_status IS NULL OR so.status = p_status)
            AND (p_dob_start IS NULL OR m.dob >= p_dob_start)
            AND (p_dob_end IS NULL OR m.dob <= p_dob_end)
        GROUP BY p.name
        ORDER BY
            CASE WHEN p_sort_by = 'latest_order' THEN MAX(so.order_datetime) END DESC,
            CASE WHEN p_sort_by = 'total_orders' THEN COUNT(DISTINCT so.id) END DESC,
            CASE WHEN p_sort_by = 'quantity' THEN SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED') END DESC,
            CASE WHEN p_sort_by = 'group_name' THEN p.name END ASC,
            SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED') DESC;

    -- group by category
    ELSIF p_group_by = 'category' THEN

        RETURN QUERY
        SELECT
            p.product_type,
            COUNT(DISTINCT so.id),
            COALESCE(SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(ROUND(
                COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0)
                / NULLIF(COUNT(DISTINCT so.id) FILTER (WHERE so.status <> 'CANCELLED'), 0),
                2
            ), 0),
            MAX(so.order_datetime),
            no_order_id, no_text, no_gender, no_text, no_price, no_text
        FROM sale_order so
        JOIN member m ON so.member_id = m.id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_status IS NULL OR so.status = p_status)
            AND (p_dob_start IS NULL OR m.dob >= p_dob_start)
            AND (p_dob_end IS NULL OR m.dob <= p_dob_end)
        GROUP BY p.product_type
        ORDER BY
            CASE WHEN p_sort_by = 'latest_order' THEN MAX(so.order_datetime) END DESC,
            CASE WHEN p_sort_by = 'total_orders' THEN COUNT(DISTINCT so.id) END DESC,
            CASE WHEN p_sort_by = 'quantity' THEN SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED') END DESC,
            CASE WHEN p_sort_by = 'group_name' THEN p.product_type END ASC,
            SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED') DESC;

    -- group by member
    ELSIF p_group_by = 'member' THEN

        RETURN QUERY
        SELECT
            m.username,
            COUNT(DISTINCT so.id),
            COALESCE(SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(ROUND(
                COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0)
                / NULLIF(COUNT(DISTINCT so.id) FILTER (WHERE so.status <> 'CANCELLED'), 0),
                2
            ), 0),
            MAX(so.order_datetime),
            no_order_id, no_text, no_gender, no_text, no_price, no_text
        FROM sale_order so
        JOIN member m ON so.member_id = m.id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_status IS NULL OR so.status = p_status)
            AND (p_dob_start IS NULL OR m.dob >= p_dob_start)
            AND (p_dob_end IS NULL OR m.dob <= p_dob_end)
        GROUP BY m.username
        ORDER BY
            CASE WHEN p_sort_by = 'latest_order' THEN MAX(so.order_datetime) END DESC,
            CASE WHEN p_sort_by = 'total_orders' THEN COUNT(DISTINCT so.id) END DESC,
            CASE WHEN p_sort_by = 'quantity' THEN SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED') END DESC,
            CASE WHEN p_sort_by = 'group_name' THEN m.username END ASC,
            SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED') DESC;

    -- group by age group
    ELSIF p_group_by = 'age_group' THEN

        RETURN QUERY
        SELECT
            m.age_group,
            COUNT(DISTINCT so.id),
            COALESCE(SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0),
            COALESCE(ROUND(
                COALESCE(SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED'), 0)
                / NULLIF(COUNT(DISTINCT so.id) FILTER (WHERE so.status <> 'CANCELLED'), 0),
                2
            ), 0),
            MAX(so.order_datetime),
            no_order_id, no_text, no_gender, no_text, no_price, no_text
        FROM sale_order so
        JOIN (
            -- identify age groups
            SELECT member.id, member.gender, member.dob,
                CASE
                    WHEN dob IS NULL THEN 'Unknown'
                    WHEN DATE_PART('year', AGE(dob)) <= 25 THEN '25 and under'
                    WHEN DATE_PART('year', AGE(dob)) <= 35 THEN '26-35'
                    WHEN DATE_PART('year', AGE(dob)) <= 50 THEN '36-50'
                    ELSE 'Over 50'
                END::VARCHAR AS age_group
            FROM member
        ) m ON so.member_id = m.id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_status IS NULL OR so.status = p_status)
            AND (p_dob_start IS NULL OR m.dob >= p_dob_start)
            AND (p_dob_end IS NULL OR m.dob <= p_dob_end)
        GROUP BY m.age_group
        ORDER BY
            CASE WHEN p_sort_by = 'latest_order' THEN MAX(so.order_datetime) END DESC,
            CASE WHEN p_sort_by = 'total_orders' THEN COUNT(DISTINCT so.id) END DESC,
            CASE WHEN p_sort_by = 'quantity' THEN SUM(soi.quantity) FILTER (WHERE so.status <> 'CANCELLED') END DESC,
            CASE WHEN p_sort_by = 'group_name' THEN m.age_group END ASC,
            SUM(soi.quantity * p.unit_price) FILTER (WHERE so.status <> 'CANCELLED') DESC;

    END IF;
END;
$$;


--
-- TOC entry 250 (class 1255 OID 200675)
-- Name: update_review(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.update_review(IN p_member_id integer, IN p_review_id integer, IN p_rating integer, IN p_review_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Error handling
    -- The member must exist
    IF NOT EXISTS (SELECT id FROM public.member WHERE id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist.', p_member_id;
    END IF;

    -- A review id must be given
    IF p_review_id IS NULL THEN
        RAISE EXCEPTION 'Review ID is required.';
    END IF;

    -- review must exist
    IF NOT EXISTS (SELECT id FROM public.review WHERE id = p_review_id) THEN
        RAISE EXCEPTION 'Review % does not exist.', p_review_id;
    END IF;

    -- review must belong to this member
    IF NOT EXISTS (
        SELECT id
        FROM public.review
        WHERE id = p_review_id
          AND member_id = p_member_id
    ) THEN
        RAISE EXCEPTION 'You can only update your own reviews.';
    END IF;

    -- rating must not be null
    IF p_rating IS NULL THEN
        RAISE EXCEPTION 'Rating is required.';
    END IF;

    -- rating must be between 1 and 5
    IF p_rating < 1 OR p_rating > 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;

    -- review text must not be empty
    IF p_review_text IS NULL OR TRIM(p_review_text) = '' THEN
        RAISE EXCEPTION 'Review text cannot be empty.';
    END IF;

    -- update query
    UPDATE public.review
    SET rating = p_rating, review_text = p_review_text, updated_at  = NOW()
    WHERE id = p_review_id;

END;
$$;


--
-- TOC entry 232 (class 1259 OID 201228)
-- Name: comment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comment (
    id integer NOT NULL,
    review_id integer NOT NULL,
    member_id integer NOT NULL,
    parent_comment_id integer,
    comment_text text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_comment_text CHECK ((TRIM(BOTH FROM comment_text) <> ''::text))
);


--
-- TOC entry 231 (class 1259 OID 201227)
-- Name: comment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.comment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5091 (class 0 OID 0)
-- Dependencies: 231
-- Name: comment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.comment_id_seq OWNED BY public.comment.id;


--
-- TOC entry 219 (class 1259 OID 199479)
-- Name: member; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(50) NOT NULL,
    dob date NOT NULL,
    password character varying(255) NOT NULL,
    role integer NOT NULL,
    gender character(1) NOT NULL
);


--
-- TOC entry 220 (class 1259 OID 199489)
-- Name: member_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5092 (class 0 OID 0)
-- Dependencies: 220
-- Name: member_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_id_seq OWNED BY public.member.id;


--
-- TOC entry 221 (class 1259 OID 199490)
-- Name: member_role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member_role (
    id integer NOT NULL,
    name character varying(25)
);


--
-- TOC entry 222 (class 1259 OID 199494)
-- Name: member_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_role_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5093 (class 0 OID 0)
-- Dependencies: 222
-- Name: member_role_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_role_id_seq OWNED BY public.member_role.id;


--
-- TOC entry 223 (class 1259 OID 199495)
-- Name: product; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product (
    id integer NOT NULL,
    name character varying(255),
    description text,
    unit_price numeric NOT NULL,
    stock_quantity numeric DEFAULT 0 NOT NULL,
    country character varying(100),
    product_type character varying(50),
    image_url character varying(255) DEFAULT '/images/product.png'::character varying,
    manufactured_on timestamp without time zone
);


--
-- TOC entry 224 (class 1259 OID 199505)
-- Name: product_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5094 (class 0 OID 0)
-- Dependencies: 224
-- Name: product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_id_seq OWNED BY public.product.id;


--
-- TOC entry 230 (class 1259 OID 201198)
-- Name: review; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review (
    id integer NOT NULL,
    member_id integer NOT NULL,
    product_id integer NOT NULL,
    rating integer NOT NULL,
    review_text text NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_review_rating CHECK (((rating >= 1) AND (rating <= 5))),
    CONSTRAINT chk_review_text CHECK ((TRIM(BOTH FROM review_text) <> ''::text))
);


--
-- TOC entry 229 (class 1259 OID 201197)
-- Name: review_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5095 (class 0 OID 0)
-- Dependencies: 229
-- Name: review_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_id_seq OWNED BY public.review.id;


--
-- TOC entry 225 (class 1259 OID 199506)
-- Name: sale_order; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order (
    id integer NOT NULL,
    member_id integer,
    order_datetime timestamp without time zone NOT NULL,
    status character varying(10)
);


--
-- TOC entry 226 (class 1259 OID 199511)
-- Name: sale_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5096 (class 0 OID 0)
-- Dependencies: 226
-- Name: sale_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_id_seq OWNED BY public.sale_order.id;


--
-- TOC entry 227 (class 1259 OID 199512)
-- Name: sale_order_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order_item (
    id integer NOT NULL,
    sale_order_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity numeric NOT NULL
);


--
-- TOC entry 228 (class 1259 OID 199521)
-- Name: sale_order_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5097 (class 0 OID 0)
-- Dependencies: 228
-- Name: sale_order_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_item_id_seq OWNED BY public.sale_order_item.id;


--
-- TOC entry 4903 (class 2604 OID 201231)
-- Name: comment id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment ALTER COLUMN id SET DEFAULT nextval('public.comment_id_seq'::regclass);


--
-- TOC entry 4894 (class 2604 OID 199522)
-- Name: member id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member ALTER COLUMN id SET DEFAULT nextval('public.member_id_seq'::regclass);


--
-- TOC entry 4895 (class 2604 OID 199523)
-- Name: member_role id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role ALTER COLUMN id SET DEFAULT nextval('public.member_role_id_seq'::regclass);


--
-- TOC entry 4896 (class 2604 OID 199524)
-- Name: product id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq'::regclass);


--
-- TOC entry 4901 (class 2604 OID 201201)
-- Name: review id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review ALTER COLUMN id SET DEFAULT nextval('public.review_id_seq'::regclass);


--
-- TOC entry 4899 (class 2604 OID 199525)
-- Name: sale_order id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order ALTER COLUMN id SET DEFAULT nextval('public.sale_order_id_seq'::regclass);


--
-- TOC entry 4900 (class 2604 OID 199526)
-- Name: sale_order_item id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item ALTER COLUMN id SET DEFAULT nextval('public.sale_order_item_id_seq'::regclass);


--
-- TOC entry 4927 (class 2606 OID 201242)
-- Name: comment comment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (id);


--
-- TOC entry 4909 (class 2606 OID 199528)
-- Name: member member_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_email_key UNIQUE (email);


--
-- TOC entry 4911 (class 2606 OID 199530)
-- Name: member member_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_pkey PRIMARY KEY (id);


--
-- TOC entry 4915 (class 2606 OID 199532)
-- Name: member_role member_role_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role
    ADD CONSTRAINT member_role_pkey PRIMARY KEY (id);


--
-- TOC entry 4913 (class 2606 OID 199534)
-- Name: member member_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_username_key UNIQUE (username);


--
-- TOC entry 4917 (class 2606 OID 199536)
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (id);


--
-- TOC entry 4923 (class 2606 OID 201214)
-- Name: review review_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_pkey PRIMARY KEY (id);


--
-- TOC entry 4921 (class 2606 OID 199538)
-- Name: sale_order_item sale_order_item_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT sale_order_item_pkey PRIMARY KEY (id);


--
-- TOC entry 4919 (class 2606 OID 199540)
-- Name: sale_order sale_order_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT sale_order_pkey PRIMARY KEY (id);


--
-- TOC entry 4929 (class 2606 OID 201244)
-- Name: comment uq_comment_id_review; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT uq_comment_id_review UNIQUE (id, review_id);


--
-- TOC entry 4925 (class 2606 OID 201216)
-- Name: review uq_review_member_product; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT uq_review_member_product UNIQUE (member_id, product_id);


--
-- TOC entry 4936 (class 2606 OID 201250)
-- Name: comment fk_comment_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_comment_member FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4937 (class 2606 OID 201255)
-- Name: comment fk_comment_parent; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_comment_parent FOREIGN KEY (parent_comment_id, review_id) REFERENCES public.comment(id, review_id) ON DELETE CASCADE;


--
-- TOC entry 4938 (class 2606 OID 201245)
-- Name: comment fk_comment_review; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_comment_review FOREIGN KEY (review_id) REFERENCES public.review(id) ON DELETE CASCADE;


--
-- TOC entry 4930 (class 2606 OID 199541)
-- Name: member fk_member_role_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT fk_member_role_id FOREIGN KEY (role) REFERENCES public.member_role(id);


--
-- TOC entry 4934 (class 2606 OID 201217)
-- Name: review fk_review_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fk_review_member FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4935 (class 2606 OID 201222)
-- Name: review fk_review_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fk_review_product FOREIGN KEY (product_id) REFERENCES public.product(id);


--
-- TOC entry 4932 (class 2606 OID 199546)
-- Name: sale_order_item fk_sale_order_item_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_product FOREIGN KEY (product_id) REFERENCES public.product(id);


--
-- TOC entry 4933 (class 2606 OID 199551)
-- Name: sale_order_item fk_sale_order_item_sale_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_sale_order FOREIGN KEY (sale_order_id) REFERENCES public.sale_order(id);


--
-- TOC entry 4931 (class 2606 OID 199556)
-- Name: sale_order fk_sale_order_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT fk_sale_order_member FOREIGN KEY (member_id) REFERENCES public.member(id);


-- Completed on 2027-01-01 14:29:14

--
-- PostgreSQL database dump complete
--

\unrestrict pteMocH7dlGHUTo9bRBufZj8h8oTJmljbI8o2wkCfYp3axjlmdczFjxHfOOWcLH

